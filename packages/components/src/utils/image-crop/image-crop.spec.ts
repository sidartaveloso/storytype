import { describe, expect, it, vi } from 'vitest';
import {
  type Canvas,
  computeCropRegion,
  computeFocusArea,
  computeRenderTransform,
  computeUsableFocusArea,
  type Dimensions,
  type Fit,
  type FocalPointPx,
  type ImageBounds,
  processImage,
  type Rect,
  type ViewportSource,
} from './index';

// ─────────────────────────────────────────────
// Reusable fixtures
// ─────────────────────────────────────────────

const IMAGE_NORMAL: ImageBounds = { x: 0, y: 0, width: 800, height: 600 };

/** Centred focal point, far from every edge */
const RADIUS = 50;
const FP_CENTER: FocalPointPx = { x: 400, y: 300, radius: RADIUS };

/** Focal point near the top-left corner */
const FP_TOP_LEFT: FocalPointPx = { x: 30, y: 20, radius: 50 };

/** Focal point near the bottom-right corner */
const FP_BOTTOM_RIGHT: FocalPointPx = { x: 780, y: 580, radius: 50 };

/** Focal point completely outside the image */
const FP_OUTSIDE: FocalPointPx = { x: -200, y: -200, radius: 30 };

const CANVAS_LANDSCAPE: Canvas = { width: 800, height: 400 };
const CANVAS_PORTRAIT: Canvas = { width: 400, height: 600 };
const CANVAS_SQUARE: Canvas = { width: 500, height: 500 };

const PADDING_NORMAL = 20;
const PADDING_ZERO = 0;

// ─────────────────────────────────────────────
// Assertion helpers
// ─────────────────────────────────────────────

function rectContains(outer: Rect, inner: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

function rectIntersects(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** Takes Dimensions so it works with a Canvas and with a Rect alike */
function aspectRatio(r: Dimensions): number {
  return r.width / r.height;
}

// ─────────────────────────────────────────────
// 1. computeFocusArea
// ─────────────────────────────────────────────

describe('computeFocusArea', () => {
  it('computes the right bounding box with a normal padding', () => {
    const area = computeFocusArea(FP_CENTER, PADDING_NORMAL);
    const side = (RADIUS + PADDING_NORMAL) * 2;

    expect(area.x).toBe(FP_CENTER.x - RADIUS - PADDING_NORMAL);
    expect(area.y).toBe(FP_CENTER.y - RADIUS - PADDING_NORMAL);
    expect(area.width).toBe(side);
    expect(area.height).toBe(side);
  });

  it('produces a square bounding box', () => {
    const area = computeFocusArea(FP_CENTER, PADDING_NORMAL);
    expect(area.width).toBe(area.height);
  });

  it('with zero padding, the bounding box is exactly the diameter of the focal point', () => {
    const area = computeFocusArea(FP_CENTER, PADDING_ZERO);
    expect(area.width).toBe(RADIUS * 2);
    expect(area.height).toBe(RADIUS * 2);
  });

  it('may go past the image limits (no clamp)', () => {
    const area = computeFocusArea(FP_TOP_LEFT, PADDING_NORMAL);
    expect(area.x).toBeLessThan(0);
    expect(area.y).toBeLessThan(0);
  });

  it('a focal point outside the image gives a completely negative focus area', () => {
    const area = computeFocusArea(FP_OUTSIDE, PADDING_ZERO);
    expect(area.x + area.width).toBeLessThan(0);
    expect(area.y + area.height).toBeLessThan(0);
  });
});

// ─────────────────────────────────────────────
// 2. computeUsableFocusArea
// ─────────────────────────────────────────────

describe('computeUsableFocusArea', () => {
  it('central focal point: the usable focus area equals the focus area', () => {
    const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
    const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);

    expect(util).toEqual(focusArea);
  });

  it('focal point at the top-left edge: clamps x and y correctly', () => {
    const focusArea = computeFocusArea(FP_TOP_LEFT, PADDING_NORMAL);
    const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);

    expect(util.x).toBeGreaterThanOrEqual(0);
    expect(util.y).toBeGreaterThanOrEqual(0);
    expect(util.width).toBeGreaterThan(0);
    expect(util.height).toBeGreaterThan(0);
  });

  it('the usable focus area is always contained in the image bounds', () => {
    const cases: FocalPointPx[] = [FP_CENTER, FP_TOP_LEFT, FP_BOTTOM_RIGHT];

    for (const fp of cases) {
      const focusArea = computeFocusArea(fp, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);

      expect(util.x).toBeGreaterThanOrEqual(0);
      expect(util.y).toBeGreaterThanOrEqual(0);
      expect(util.x + util.width).toBeLessThanOrEqual(IMAGE_NORMAL.width);
      expect(util.y + util.height).toBeLessThanOrEqual(IMAGE_NORMAL.height);
    }
  });

  it('the usable focus area is never larger than the focus area', () => {
    const focusArea = computeFocusArea(FP_TOP_LEFT, PADDING_NORMAL);
    const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);

    expect(util.width).toBeLessThanOrEqual(focusArea.width);
    expect(util.height).toBeLessThanOrEqual(focusArea.height);
  });

  it('focal point completely outside the image: falls back to the centre of the image', () => {
    const focusArea = computeFocusArea(FP_OUTSIDE, PADDING_ZERO);
    const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);

    expect(util.width).toBeGreaterThan(0);
    expect(util.height).toBeGreaterThan(0);
    expect(rectIntersects(util, IMAGE_NORMAL)).toBe(true);
  });
});

// ─────────────────────────────────────────────
// 3. computeCropRegion per fit + viewport source
// ─────────────────────────────────────────────

describe('computeCropRegion', () => {
  // ── contain ──────────────────────────────────

  describe('fit: contain', () => {
    it('[intended] the crop region equals the focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'contain',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(focusArea);
    });

    it('[available] the crop region equals the usable focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'contain',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(util);
    });

    it('[intended] focal point at the edge: the crop region may go past the image but contains the focus', () => {
      const focusArea = computeFocusArea(FP_TOP_LEFT, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'contain',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(rectContains(crop, util)).toBe(true);
    });
  });

  // ── cover ─────────────────────────────────────

  describe('fit: cover', () => {
    it('[available] the crop region has the aspect ratio of the canvas', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_LANDSCAPE,
        image: IMAGE_NORMAL,
      });

      expect(aspectRatio(crop)).toBeCloseTo(aspectRatio(CANVAS_LANDSCAPE), 5);
    });

    it('[available] the crop region contains the usable focus area (invariant)', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_LANDSCAPE,
        image: IMAGE_NORMAL,
      });

      expect(rectContains(crop, util)).toBe(true);
    });

    it('[available] the crop region is inside the image bounds after the clamp', () => {
      const focusArea = computeFocusArea(FP_TOP_LEFT, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_LANDSCAPE,
        image: IMAGE_NORMAL,
      });

      expect(crop.x).toBeGreaterThanOrEqual(0);
      expect(crop.y).toBeGreaterThanOrEqual(0);
      expect(crop.x + crop.width).toBeLessThanOrEqual(IMAGE_NORMAL.width);
      expect(crop.y + crop.height).toBeLessThanOrEqual(IMAGE_NORMAL.height);
    });

    it('[intended] warns, because it may produce background fill', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      computeCropRegion({
        fit: 'cover',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_LANDSCAPE,
        image: IMAGE_NORMAL,
      });

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('cover + intended'));

      consoleSpy.mockRestore();
    });

    it('[available] portrait canvas: the portrait aspect ratio is kept', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_PORTRAIT,
        image: IMAGE_NORMAL,
      });

      expect(aspectRatio(crop)).toBeCloseTo(aspectRatio(CANVAS_PORTRAIT), 5);
    });

    it('[available] square canvas: square crop region', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop.width).toBeCloseTo(crop.height, 5);
    });

    it('[available] focal point at the bottom-right edge: the crop region is translated, not distorted', () => {
      const focusArea = computeFocusArea(FP_BOTTOM_RIGHT, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'cover',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_LANDSCAPE,
        image: IMAGE_NORMAL,
      });

      expect(aspectRatio(crop)).toBeCloseTo(aspectRatio(CANVAS_LANDSCAPE), 5);
      expect(crop.x + crop.width).toBeLessThanOrEqual(IMAGE_NORMAL.width);
      expect(crop.y + crop.height).toBeLessThanOrEqual(IMAGE_NORMAL.height);
    });
  });

  // ── fill ──────────────────────────────────────

  describe('fit: fill', () => {
    it('[intended] the crop region equals the focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'fill',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(focusArea);
    });

    it('[available] the crop region equals the usable focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'fill',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(util);
    });
  });

  // ── none ──────────────────────────────────────

  describe('fit: none', () => {
    it('[intended] the crop region equals the focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'none',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(focusArea);
    });

    it('[available] the crop region equals the usable focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'none',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(util);
    });
  });

  // ── scale-down ────────────────────────────────

  describe('fit: scale-down', () => {
    it('[intended] the crop region equals the focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'scale-down',
        viewportSource: 'intended',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(focusArea);
    });

    it('[available] the crop region equals the usable focus area', () => {
      const focusArea = computeFocusArea(FP_CENTER, PADDING_NORMAL);
      const util = computeUsableFocusArea(focusArea, IMAGE_NORMAL);
      const crop = computeCropRegion({
        fit: 'scale-down',
        viewportSource: 'available',
        focusArea,
        usableFocusArea: util,
        canvas: CANVAS_SQUARE,
        image: IMAGE_NORMAL,
      });

      expect(crop).toEqual(util);
    });
  });
});

// ─────────────────────────────────────────────
// 4. computeRenderTransform — scale and position per fit
// ─────────────────────────────────────────────

describe('computeRenderTransform', () => {
  describe('fit: contain', () => {
    it('the scale keeps the aspect ratio and fits the canvas', () => {
      const crop = { x: 330, y: 230, width: 140, height: 140 };
      const result = computeRenderTransform({
        fit: 'contain',
        cropRegion: crop,
        canvas: CANVAS_SQUARE,
      });

      const rendered = { w: crop.width * result.scale, h: crop.height * result.scale };
      expect(rendered.w).toBeLessThanOrEqual(CANVAS_SQUARE.width + 0.001);
      expect(rendered.h).toBeLessThanOrEqual(CANVAS_SQUARE.height + 0.001);
    });

    it('the image is centred on the canvas (letterbox)', () => {
      const crop = { x: 0, y: 0, width: 100, height: 50 };
      const result = computeRenderTransform({
        fit: 'contain',
        cropRegion: crop,
        canvas: CANVAS_SQUARE,
      });

      // crop 100×50 on a 500×500 canvas: scale=5 → rendered 500×250 → letterbox on the Y axis
      expect(result.offsetY).toBeGreaterThan(0);
    });
  });

  describe('fit: cover', () => {
    it('the scale fills the canvas exactly (no letterbox)', () => {
      const canvas = CANVAS_LANDSCAPE;
      const crop = { x: 0, y: 0, width: 800, height: 400 };
      const result = computeRenderTransform({ fit: 'cover', cropRegion: crop, canvas });

      const rendered = { w: crop.width * result.scale, h: crop.height * result.scale };
      expect(rendered.w).toBeCloseTo(canvas.width, 1);
      expect(rendered.h).toBeCloseTo(canvas.height, 1);
    });

    it('the offset is zero when the crop is exactly the canvas', () => {
      const canvas = CANVAS_LANDSCAPE;
      const crop = { x: 0, y: 0, width: canvas.width, height: canvas.height };
      const result = computeRenderTransform({ fit: 'cover', cropRegion: crop, canvas });

      expect(result.offsetX).toBeCloseTo(0, 3);
      expect(result.offsetY).toBeCloseTo(0, 3);
    });
  });

  describe('fit: fill', () => {
    it('scaleX and scaleY are independent (may distort)', () => {
      const crop = { x: 0, y: 0, width: 100, height: 200 };
      const result = computeRenderTransform({
        fit: 'fill',
        cropRegion: crop,
        canvas: CANVAS_SQUARE,
      });

      expect(result.scaleX).toBeCloseTo(CANVAS_SQUARE.width / crop.width, 5);
      expect(result.scaleY).toBeCloseTo(CANVAS_SQUARE.height / crop.height, 5);
    });
  });

  describe('fit: none', () => {
    it('the scale is always 1', () => {
      const crop = { x: 0, y: 0, width: 140, height: 140 };
      const result = computeRenderTransform({
        fit: 'none',
        cropRegion: crop,
        canvas: CANVAS_SQUARE,
      });

      expect(result.scale).toBe(1);
    });

    it('the image is centred on the canvas', () => {
      const crop = { x: 0, y: 0, width: 100, height: 100 };
      const result = computeRenderTransform({
        fit: 'none',
        cropRegion: crop,
        canvas: CANVAS_SQUARE,
      });

      expect(result.offsetX).toBeCloseTo((CANVAS_SQUARE.width - crop.width) / 2, 3);
      expect(result.offsetY).toBeCloseTo((CANVAS_SQUARE.height - crop.height) / 2, 3);
    });
  });

  describe('fit: scale-down', () => {
    it('never upscales (scale <= 1)', () => {
      const smallCrop = { x: 0, y: 0, width: 50, height: 50 };
      const result = computeRenderTransform({
        fit: 'scale-down',
        cropRegion: smallCrop,
        canvas: CANVAS_SQUARE,
      });

      expect(result.scale).toBeLessThanOrEqual(1);
    });

    it('downscales when the crop is larger than the canvas', () => {
      const largeCrop = { x: 0, y: 0, width: 1000, height: 1000 };
      const result = computeRenderTransform({
        fit: 'scale-down',
        cropRegion: largeCrop,
        canvas: CANVAS_SQUARE,
      });

      expect(result.scale).toBeLessThan(1);
    });

    it('behaves exactly like contain when the crop is larger than the canvas', () => {
      const largeCrop = { x: 0, y: 0, width: 1000, height: 800 };
      const sdResult = computeRenderTransform({
        fit: 'scale-down',
        cropRegion: largeCrop,
        canvas: CANVAS_SQUARE,
      });
      const containResult = computeRenderTransform({
        fit: 'contain',
        cropRegion: largeCrop,
        canvas: CANVAS_SQUARE,
      });

      expect(sdResult.scale).toBeCloseTo(containResult.scale, 5);
    });
  });
});

// ─────────────────────────────────────────────
// 5. processImage — end-to-end integration
// ─────────────────────────────────────────────

describe('processImage (integration)', () => {
  const BASE_PARAMS = {
    image: IMAGE_NORMAL,
    padding: PADDING_NORMAL,
    canvas: CANVAS_SQUARE,
    viewportSource: 'intended' as ViewportSource,
  };

  it('returns the focus area, the usable focus area, the crop region and the render transform', () => {
    const result = processImage({ ...BASE_PARAMS, focalPoint: FP_CENTER, fit: 'contain' });

    expect(result.focusArea).toBeDefined();
    expect(result.usableFocusArea).toBeDefined();
    expect(result.cropRegion).toBeDefined();
    expect(result.renderTransform).toBeDefined();
  });

  it('the usable focus area is always contained in the original image', () => {
    const fits: Fit[] = ['cover', 'contain', 'fill', 'none', 'scale-down'];

    for (const fit of fits) {
      const result = processImage({
        ...BASE_PARAMS,
        focalPoint: FP_CENTER,
        fit,
        viewportSource: 'available',
      });
      expect(rectContains(IMAGE_NORMAL, result.usableFocusArea)).toBe(true);
    }
  });

  it('invariant: the crop region contains the usable focus area in every mode', () => {
    const fits: Fit[] = ['cover', 'contain', 'fill', 'none', 'scale-down'];

    for (const fit of fits) {
      const result = processImage({
        ...BASE_PARAMS,
        focalPoint: FP_CENTER,
        fit,
        viewportSource: 'available',
      });
      expect(rectContains(result.cropRegion, result.usableFocusArea)).toBe(true);
    }
  });

  it('cover: the crop region has the aspect ratio of the canvas', () => {
    const result = processImage({
      ...BASE_PARAMS,
      focalPoint: FP_CENTER,
      fit: 'cover',
      viewportSource: 'available',
    });
    expect(aspectRatio(result.cropRegion)).toBeCloseTo(aspectRatio(CANVAS_SQUARE), 5);
  });

  it('none: the render scale is always 1', () => {
    const result = processImage({ ...BASE_PARAMS, focalPoint: FP_CENTER, fit: 'none' });
    expect(result.renderTransform.scale).toBe(1);
  });

  it('scale-down: the render scale never goes above 1', () => {
    const result = processImage({ ...BASE_PARAMS, focalPoint: FP_CENTER, fit: 'scale-down' });
    expect(result.renderTransform.scale).toBeLessThanOrEqual(1);
  });
});

// ─────────────────────────────────────────────
// 6. Edge cases
// ─────────────────────────────────────────────

describe('edge cases', () => {
  it('zero padding + zero radius: the minimum crop area must be > 0', () => {
    const fp: FocalPointPx = { x: 400, y: 300, radius: 0 };
    const result = processImage({
      image: IMAGE_NORMAL,
      focalPoint: fp,
      padding: 0,
      canvas: CANVAS_SQUARE,
      fit: 'contain',
      viewportSource: 'intended',
    });

    expect(result.cropRegion.width).toBeGreaterThan(0);
    expect(result.cropRegion.height).toBeGreaterThan(0);
  });

  it('focal point completely outside the image: falls back to the centre of the image', () => {
    const result = processImage({
      image: IMAGE_NORMAL,
      focalPoint: FP_OUTSIDE,
      padding: PADDING_ZERO,
      canvas: CANVAS_SQUARE,
      fit: 'contain',
      viewportSource: 'available',
    });

    expect(rectIntersects(result.cropRegion, IMAGE_NORMAL)).toBe(true);
  });

  it('image smaller than the canvas in cover: the crop clamps without distorting the aspect ratio', () => {
    const smallImage: ImageBounds = { x: 0, y: 0, width: 100, height: 100 };
    const fp: FocalPointPx = { x: 50, y: 50, radius: 20 };

    const result = processImage({
      image: smallImage,
      focalPoint: fp,
      padding: PADDING_NORMAL,
      canvas: CANVAS_LANDSCAPE,
      fit: 'cover',
      viewportSource: 'available',
    });

    expect(aspectRatio(result.cropRegion)).toBeCloseTo(aspectRatio(CANVAS_LANDSCAPE), 5);
  });

  it('focal point at the edge with contain+intended: the crop equals the focus area', () => {
    const result = processImage({
      image: IMAGE_NORMAL,
      focalPoint: FP_TOP_LEFT,
      padding: PADDING_NORMAL,
      canvas: CANVAS_SQUARE,
      fit: 'contain',
      viewportSource: 'intended',
    });

    expect(result.cropRegion).toEqual(result.focusArea);
  });

  it('contain + available with the focal point at the edge: usable focus area with x and y >= 0', () => {
    const result = processImage({
      image: IMAGE_NORMAL,
      focalPoint: FP_TOP_LEFT,
      padding: PADDING_NORMAL,
      canvas: CANVAS_SQUARE,
      fit: 'contain',
      viewportSource: 'available',
    });

    expect(result.usableFocusArea.x).toBeGreaterThanOrEqual(0);
    expect(result.usableFocusArea.y).toBeGreaterThanOrEqual(0);
  });
});
