import { describe, expect, it } from 'vitest';
import { computed, createApp, nextTick, ref } from 'vue';

import type {
  Canvas,
  Fit,
  FocalPointPx,
  ImageBounds,
  ViewportSource,
} from '../../utils/image-crop';
import { processImage } from '../../utils/image-crop';
import { useImageCrop } from './use-image-crop';
import type { UseImageCropOptions } from './use-image-crop.types';

// ─────────────────────────────────────────────
// Helper: runs a composable inside a real Vue app
// ─────────────────────────────────────────────

function withSetup<T>(composable: () => T): T {
  let result!: T;
  const app = createApp({
    setup() {
      result = composable();
      return () => {};
    },
  });
  app.mount(document.createElement('div'));
  return result;
}

// ─────────────────────────────────────────────
// Fixtures
// ─────────────────────────────────────────────

const IMAGE: ImageBounds = { x: 0, y: 0, width: 800, height: 600 };
const FP_CENTER: FocalPointPx = { x: 400, y: 300, radius: 50 };
const FP_BORDER: FocalPointPx = { x: 10, y: 10, radius: 50 };
const CANVAS_SQ: Canvas = { width: 500, height: 500 };
const PADDING = 20;

function baseOptions(overrides: Partial<UseImageCropOptions> = {}): UseImageCropOptions {
  return {
    image: IMAGE,
    focalPoint: FP_CENTER,
    padding: PADDING,
    canvas: CANVAS_SQ,
    fit: 'contain',
    ...overrides,
  };
}

// ─────────────────────────────────────────────
// 1. Initialisation
// ─────────────────────────────────────────────

describe('useImageCrop — initialisation', () => {
  it('returns a non-null result with valid inputs', () => {
    const { result } = withSetup(() => useImageCrop(baseOptions()));
    expect(result).not.toBeNull();
  });

  it('isReady is true with every input present', () => {
    const { isReady } = withSetup(() => useImageCrop(baseOptions()));
    expect(isReady).toBe(true);
  });

  it('isReady is false when the canvas is undefined', () => {
    const canvas = ref<Canvas | undefined>(undefined);
    const { isReady } = withSetup(() => useImageCrop(baseOptions({ canvas })));
    expect(isReady).toBe(false);
  });

  it('exposes every derived field', () => {
    const r = withSetup(() => useImageCrop(baseOptions()));
    expect(r.focusArea).not.toBeNull();
    expect(r.usableFocusArea).not.toBeNull();
    expect(r.cropRegion).not.toBeNull();
    expect(r.renderTransform).not.toBeNull();
    expect(r.viewportSource).not.toBeNull();
    expect(r.background).not.toBeNull();
  });
});

// ─────────────────────────────────────────────
// 2. Reactivity — ref as input
// ─────────────────────────────────────────────

describe('useImageCrop — reactivity with ref', () => {
  it('recomputes when focalPoint changes', async () => {
    const focalPoint = ref<FocalPointPx>(FP_CENTER);
    const r = withSetup(() => useImageCrop(baseOptions({ focalPoint })));

    const cropBefore = { ...r.cropRegion };

    focalPoint.value = { x: 100, y: 100, radius: 50 };
    await nextTick();

    expect(r.cropRegion).not.toEqual(cropBefore);
  });

  it('recomputes when canvas changes', async () => {
    const canvas = ref<Canvas>(CANVAS_SQ);
    const r = withSetup(() => useImageCrop(baseOptions({ canvas })));

    const transformBefore = { ...r.renderTransform };

    canvas.value = { width: 1200, height: 400 };
    await nextTick();

    expect(r.renderTransform).not.toEqual(transformBefore);
  });

  it('recomputes when fit changes', async () => {
    const fit = ref<Fit>('contain');
    // Landscape canvas (2:1): contain+intended uses the square focusArea (140×140),
    // cover+available expands to the 2:1 aspect ratio → a visibly different cropRegion.
    const r = withSetup(() =>
      useImageCrop(baseOptions({ fit, canvas: { width: 800, height: 400 } }))
    );

    const cropBefore = { ...r.cropRegion };

    fit.value = 'cover';
    await nextTick();

    expect(r.cropRegion).not.toEqual(cropBefore);
  });

  it('recomputes when padding changes', async () => {
    const padding = ref(20);
    const r = withSetup(() => useImageCrop(baseOptions({ padding })));

    const areaBefore = { ...r.focusArea };

    padding.value = 60;
    await nextTick();

    expect(r.focusArea).not.toEqual(areaBefore);
  });

  it('recomputes when viewportSource changes', async () => {
    const viewportSource = ref<ViewportSource>('intended');
    const r = withSetup(() => useImageCrop(baseOptions({ focalPoint: FP_BORDER, viewportSource })));

    const cropBefore = { ...r.cropRegion };

    viewportSource.value = 'available';
    await nextTick();

    expect(r.cropRegion).not.toEqual(cropBefore);
  });
});

// ─────────────────────────────────────────────
// 3. Reactivity — computed as input
// ─────────────────────────────────────────────

describe('useImageCrop — reactivity with computed', () => {
  it('recomputes when a computed focalPoint changes through its source', async () => {
    const x = ref(400);
    const focalPoint = computed<FocalPointPx>(() => ({ x: x.value, y: 300, radius: 50 }));
    const r = withSetup(() => useImageCrop(baseOptions({ focalPoint })));

    const cropBefore = { ...r.cropRegion };

    x.value = 100;
    await nextTick();

    expect(r.cropRegion).not.toEqual(cropBefore);
  });

  it('a computed canvas triggers a recomputation', async () => {
    const width = ref(500);
    const canvas = computed<Canvas>(() => ({ width: width.value, height: 500 }));
    const r = withSetup(() => useImageCrop(baseOptions({ canvas })));

    const scaleBefore = r.renderTransform?.scale;

    // Width drops to 100: the scale goes from min(500/140, 500/140)=3.57 to
    // min(100/140, 500/140)=0.71 — the width becomes the limiting factor.
    width.value = 100;
    await nextTick();

    expect(r.renderTransform?.scale).not.toBe(scaleBefore);
  });
});

// ─────────────────────────────────────────────
// 4. Plain (non-reactive) input — must work just the same
// ─────────────────────────────────────────────

describe('useImageCrop — plain inputs (no ref)', () => {
  it('takes plain objects without errors', () => {
    const r = withSetup(() =>
      useImageCrop({
        image: { x: 0, y: 0, width: 800, height: 600 },
        focalPoint: { x: 400, y: 300, radius: 50 },
        padding: 20,
        canvas: { width: 500, height: 500 },
        fit: 'cover',
      })
    );

    expect(r.isReady).toBe(true);
    expect(r.cropRegion).not.toBeNull();
  });
});

// ─────────────────────────────────────────────
// 5. Background and viewportSource defaults
// ─────────────────────────────────────────────

describe('useImageCrop — defaults', () => {
  it('the default background is "transparent"', () => {
    const r = withSetup(() => useImageCrop(baseOptions()));
    expect(r.background).toBe('transparent');
  });

  it('a reactive background is applied', () => {
    const background = ref('#ff0000');
    const r = withSetup(() => useImageCrop(baseOptions({ background })));
    expect(r.background).toBe('#ff0000');
  });

  it('the background updates reactively', async () => {
    const background = ref('transparent');
    const r = withSetup(() => useImageCrop(baseOptions({ background })));

    background.value = 'rgba(0,0,0,0.5)';
    await nextTick();

    expect(r.background).toBe('rgba(0,0,0,0.5)');
  });

  it('the default viewportSource of cover is "available"', () => {
    const r = withSetup(() => useImageCrop(baseOptions({ fit: 'cover' })));
    expect(r.viewportSource).toBe('available');
  });

  it('the default viewportSource of contain is "intended"', () => {
    const r = withSetup(() => useImageCrop(baseOptions({ fit: 'contain' })));
    expect(r.viewportSource).toBe('intended');
  });
});

// ─────────────────────────────────────────────
// 6. isReady — guard against invalid inputs
// ─────────────────────────────────────────────

describe('useImageCrop — isReady', () => {
  it('false when focalPoint is undefined', () => {
    const fp = ref<FocalPointPx | undefined>(undefined);
    const { isReady } = withSetup(() => useImageCrop(baseOptions({ focalPoint: fp })));
    expect(isReady).toBe(false);
  });

  it('false when padding is null', () => {
    const { isReady } = withSetup(() =>
      useImageCrop(baseOptions({ padding: null as unknown as undefined }))
    );
    expect(isReady).toBe(false);
  });

  it('goes false → true when the canvas becomes available', async () => {
    const canvas = ref<Canvas | undefined>(undefined);
    const r = withSetup(() => useImageCrop(baseOptions({ canvas })));

    expect(r.isReady).toBe(false);

    canvas.value = { width: 500, height: 500 };
    await nextTick();

    expect(r.isReady).toBe(true);
    expect(r.cropRegion).not.toBeNull();
  });

  it('the derived fields are null when isReady is false', () => {
    const canvas = ref<Canvas | undefined>(undefined);
    const r = withSetup(() => useImageCrop(baseOptions({ canvas })));

    expect(r.focusArea).toBeNull();
    expect(r.usableFocusArea).toBeNull();
    expect(r.cropRegion).toBeNull();
    expect(r.renderTransform).toBeNull();
  });
});

// ─────────────────────────────────────────────
// 7. Consistency with processImage (integration)
// ─────────────────────────────────────────────

describe('useImageCrop — consistency with processImage', () => {
  it('the result is identical to processImage with the same inputs', () => {
    const opts = baseOptions({ fit: 'cover', viewportSource: 'available' });
    const r = withSetup(() => useImageCrop(opts));

    const expected = processImage({
      image: IMAGE,
      focalPoint: FP_CENTER,
      padding: PADDING,
      canvas: CANVAS_SQ,
      fit: 'cover',
      viewportSource: 'available',
    });

    expect(r.result).toEqual(expected);
  });

  it('every derived field matches the same field of the result', () => {
    const r = withSetup(() => useImageCrop(baseOptions()));

    expect(r.focusArea).toEqual(r.result?.focusArea);
    expect(r.usableFocusArea).toEqual(r.result?.usableFocusArea);
    expect(r.cropRegion).toEqual(r.result?.cropRegion);
    expect(r.renderTransform).toEqual(r.result?.renderTransform);
    expect(r.viewportSource).toEqual(r.result?.viewportSource);
    expect(r.background).toEqual(r.result?.background);
  });
});
