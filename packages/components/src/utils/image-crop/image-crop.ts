import type {
  ComputeCropRegionParams,
  ComputeRenderTransformParams,
  Fit,
  FocalPointPx,
  ImageBounds,
  ProcessImageInput,
  ProcessImageResult,
  Rect,
  RenderTransform,
  ViewportSource,
} from './image-crop.types';

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

/** Minimum crop area, in pixels, so no rectangle is ever degenerate */
const MIN_CROP_SIZE = 1;

/**
 * Default viewport source per fit.
 * cover is the only one whose contract is incompatible with background fill.
 */
const DEFAULT_VIEWPORT_SOURCE: Record<Fit, ViewportSource> = {
  cover: 'available',
  contain: 'intended',
  fill: 'intended',
  none: 'intended',
  'scale-down': 'intended',
};

// ─────────────────────────────────────────────────────────────────────────────
// Geometric helpers (private)
// ─────────────────────────────────────────────────────────────────────────────

function intersectRects(a: Rect, b: Rect): Rect | null {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);

  if (x2 <= x1 || y2 <= y1) return null;

  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

/**
 * Translates `rect` so it fits inside `bounds` without resizing it.
 * If `rect` is larger than `bounds` on an axis, it is anchored at 0.
 */
function clampTranslate(rect: Rect, bounds: ImageBounds): Rect {
  let { x, y, width, height } = rect;

  width = Math.min(width, bounds.width);
  height = Math.min(height, bounds.height);

  x = Math.min(x, bounds.x + bounds.width - width);
  y = Math.min(y, bounds.y + bounds.height - height);

  x = Math.max(x, bounds.x);
  y = Math.max(y, bounds.y);

  return { x, y, width, height };
}

function centerOf(r: Rect): { cx: number; cy: number } {
  return { cx: r.x + r.width / 2, cy: r.y + r.height / 2 };
}

function fallbackCenter(image: ImageBounds): Rect {
  return {
    x: image.x + image.width / 2 - MIN_CROP_SIZE / 2,
    y: image.y + image.height / 2 - MIN_CROP_SIZE / 2,
    width: MIN_CROP_SIZE,
    height: MIN_CROP_SIZE,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1 — focus area
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Computes the square bounding box around the focal point, with padding.
 * It may go past the image limits — no clamp here, on purpose.
 */
export function computeFocusArea(focalPoint: FocalPointPx, padding: number): Rect {
  const radius = focalPoint.radius ?? 0;
  const halfSide = radius + padding;
  const side = Math.max(halfSide * 2, MIN_CROP_SIZE);

  return {
    x: focalPoint.x - halfSide,
    y: focalPoint.y - halfSide,
    width: side,
    height: side,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2 — usable focus area
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Intersection between the focus area and the image bounds.
 * Always contained in the image. If the intersection is empty (focal point
 * outside the image), falls back to the centre of the image, with minimum area.
 */
export function computeUsableFocusArea(focusArea: Rect, image: ImageBounds): Rect {
  const intersection = intersectRects(focusArea, image);

  if (!intersection) return fallbackCenter(image);

  return intersection;
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 3 — crop region per fit
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Computes the rectangle to crop from the original image.
 * Invariant: the crop region always contains the usable focus area.
 */
export function computeCropRegion(params: ComputeCropRegionParams): Rect {
  const { fit, viewportSource, focusArea, usableFocusArea, canvas, image } = params;

  if (fit === 'cover' && viewportSource === 'intended')
    console.warn(
      '[image-crop] cover + intended: the crop region may produce background fill, which breaks the contract of the cover fit.'
    );

  switch (fit) {
    case 'contain':
    case 'scale-down':
    case 'none':
    case 'fill':
      return viewportSource === 'intended' ? focusArea : usableFocusArea;

    case 'cover':
      return computeCoverCropRegion({ viewportSource, focusArea, usableFocusArea, canvas, image });
  }
}

function computeCoverCropRegion(params: Omit<ComputeCropRegionParams, 'fit'>): Rect {
  const { viewportSource, focusArea, usableFocusArea, canvas, image } = params;

  const base = viewportSource === 'intended' ? focusArea : usableFocusArea;

  const canvasRatio = canvas.width / canvas.height;
  const baseRatio = base.width / base.height;

  let targetWidth: number;
  let targetHeight: number;

  if (baseRatio < canvasRatio) {
    targetWidth = base.height * canvasRatio;
    targetHeight = base.height;
  } else {
    targetWidth = base.width;
    targetHeight = base.width / canvasRatio;
  }

  // If the target exceeds the image bounds, shrink it proportionally to keep the
  // aspect ratio of the canvas. Without this, clampTranslate would truncate one
  // dimension only and break the aspect-ratio contract of the cover fit.
  const scaleToFit = Math.min(image.width / targetWidth, image.height / targetHeight, 1);
  targetWidth *= scaleToFit;
  targetHeight *= scaleToFit;

  const { cx, cy } = centerOf(base);

  const expanded: Rect = {
    x: cx - targetWidth / 2,
    y: cy - targetHeight / 2,
    width: targetWidth,
    height: targetHeight,
  };

  return clampTranslate(expanded, image);
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 4 — render transform
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Computes how the crop region is mapped onto the canvas.
 */
export function computeRenderTransform(params: ComputeRenderTransformParams): RenderTransform {
  const { fit, cropRegion, canvas } = params;

  switch (fit) {
    case 'contain': {
      const scale = Math.min(canvas.width / cropRegion.width, canvas.height / cropRegion.height);
      const offsetX = (canvas.width - cropRegion.width * scale) / 2;
      const offsetY = (canvas.height - cropRegion.height * scale) / 2;
      return { scale, scaleX: scale, scaleY: scale, offsetX, offsetY };
    }

    case 'cover': {
      const scale = canvas.width / cropRegion.width;
      return { scale, scaleX: scale, scaleY: scale, offsetX: 0, offsetY: 0 };
    }

    case 'fill': {
      const scaleX = canvas.width / cropRegion.width;
      const scaleY = canvas.height / cropRegion.height;
      const scale = Math.max(scaleX, scaleY);
      return { scale, scaleX, scaleY, offsetX: 0, offsetY: 0 };
    }

    case 'none': {
      const offsetX = (canvas.width - cropRegion.width) / 2;
      const offsetY = (canvas.height - cropRegion.height) / 2;
      return { scale: 1, scaleX: 1, scaleY: 1, offsetX, offsetY };
    }

    case 'scale-down': {
      const containScale = Math.min(
        canvas.width / cropRegion.width,
        canvas.height / cropRegion.height
      );
      const scale = Math.min(containScale, 1);
      const offsetX = (canvas.width - cropRegion.width * scale) / 2;
      const offsetY = (canvas.height - cropRegion.height * scale) / 2;
      return { scale, scaleX: scale, scaleY: scale, offsetX, offsetY };
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API — processImage
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Processes an image from a focal point, a padding, a canvas and a fit mode.
 * Returns every computed area and the render transform.
 *
 * @example
 * ```ts
 * const result = processImage({
 *   image:          { x: 0, y: 0, width: 1920, height: 1080 },
 *   focalPoint:     { x: 960, y: 200, radius: 80 },
 *   padding:        30,
 *   canvas:         { width: 400, height: 400 },
 *   fit:            'cover',
 *   viewportSource: 'available',
 *   background:     '#000',
 * })
 * ```
 */
export function processImage(input: ProcessImageInput): ProcessImageResult {
  const { image, focalPoint, padding, canvas, fit, background = 'transparent' } = input;

  const viewportSource: ViewportSource = input.viewportSource ?? DEFAULT_VIEWPORT_SOURCE[fit];

  const focusArea = computeFocusArea(focalPoint, padding);
  const usableFocusArea = computeUsableFocusArea(focusArea, image);
  const cropRegion = computeCropRegion({
    fit,
    viewportSource,
    focusArea,
    usableFocusArea,
    canvas,
    image,
  });
  const renderTransform = computeRenderTransform({ fit, cropRegion, canvas });

  return {
    focusArea,
    usableFocusArea,
    cropRegion,
    renderTransform,
    viewportSource,
    background,
  };
}
