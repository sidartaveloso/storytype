import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { processImage } from '../../../utils/image-crop';
import type { FocalPoint } from './FocalImage.types';
import { focalPointToPixels } from './FocalImage.types';
import FocalImage from './FocalImage.vue';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const NATURAL = { width: 800, height: 600 };
const CANVAS = { width: 200, height: 200 };

const VIEWPORT = '.storytype-focal-image__viewport';
const SKELETON = '.storytype-focal-image__skeleton';
const HANDLE = '.storytype-focal-image__resize-handle';

type Wrapper = ReturnType<typeof mountImage>;

/** Oracle: computes the expected style of the <img> from the crop pipeline */
function expectedStyle(focalPoint: FocalPoint, fit: 'cover' | 'contain' = 'cover') {
  const { focalPointPx, paddingPx } = focalPointToPixels(focalPoint, NATURAL);
  const r = processImage({
    image: { x: 0, y: 0, width: NATURAL.width, height: NATURAL.height },
    focalPoint: focalPointPx,
    padding: paddingPx,
    canvas: CANVAS,
    fit,
    viewportSource: focalPoint.viewportSource,
    background:
      focalPoint.viewportSource === 'intended'
        ? (focalPoint.background ?? 'transparent')
        : undefined,
  });
  return {
    width: NATURAL.width * r.renderTransform.scaleX,
    height: NATURAL.height * r.renderTransform.scaleY,
    left: r.renderTransform.offsetX - r.cropRegion.x * r.renderTransform.scaleX,
    top: r.renderTransform.offsetY - r.cropRegion.y * r.renderTransform.scaleY,
  };
}

/** Simulates the load of the native <img>, with known dimensions */
async function simulateLoad(wrapper: Wrapper, natural = NATURAL) {
  const img = wrapper.find('img');
  expect(img.exists()).toBe(true);
  Object.defineProperty(img.element, 'naturalWidth', { value: natural.width });
  Object.defineProperty(img.element, 'naturalHeight', { value: natural.height });
  await img.trigger('load');
  await flushPromises();
}

function mountImage(
  props: Record<string, unknown>,
  options: { attrs?: Record<string, unknown>; errorHandler?: (error: unknown) => void } = {}
) {
  return mount(FocalImage, {
    props: {
      image: 'https://example.com/photo.jpg',
      width: CANVAS.width,
      height: CANVAS.height,
      disableLoadingEffect: true,
      ...props,
    },
    attrs: options.attrs,
    global: options.errorHandler ? { config: { errorHandler: options.errorHandler } } : {},
  });
}

function rootOf(wrapper: Wrapper): HTMLElement {
  return wrapper.find('.storytype-focal-image').element as HTMLElement;
}

function imgStyleOf(wrapper: Wrapper): CSSStyleDeclaration {
  return wrapper.find('img').element.style;
}

function lastFocalPoint(wrapper: Wrapper): FocalPoint {
  const emitted = wrapper.emitted('update:focalPoint') ?? [];
  expect(emitted.length).toBeGreaterThan(0);
  return emitted[emitted.length - 1][0] as FocalPoint;
}

/**
 * jsdom has no PointerEvent and trigger() cannot set clientX (getter-only) —
 * so a native MouseEvent is dispatched with the pointer* type.
 */
function dispatch(el: Element, type: string, x = 0, y = 0, ctrl = false) {
  el.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, ctrlKey: ctrl, bubbles: true }));
}

interface Observed {
  el: Element;
  cb: ResizeObserverCallback;
}

/** A ResizeObserver double that records what is observed, with its callback */
function stubResizeObserver(): Observed[] {
  const observed: Observed[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe = (el: Element) => observed.push({ el, cb: this.cb });
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
  );
  return observed;
}

function measure({ el, cb }: Observed, size: { width: number; height: number }) {
  cb(
    [{ target: el, contentRect: size } as unknown as ResizeObserverEntry],
    undefined as unknown as ResizeObserver
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// focalPointToPixels — the unit boundary
// ─────────────────────────────────────────────────────────────────────────────

describe('focalPointToPixels', () => {
  it('converts 0–1 coordinates to pixels, with the defaults of radius and padding', () => {
    const { focalPointPx, paddingPx } = focalPointToPixels({ x: 0.5, y: 0.25 }, NATURAL);
    expect(focalPointPx).toEqual({ x: 400, y: 150, radius: 60 }); // 0.1 * 600
    expect(paddingPx).toBe(0);
  });

  it('honours an explicit radius and padding, relative to the shorter side', () => {
    const { focalPointPx, paddingPx } = focalPointToPixels(
      { x: 1, y: 1, radius: 0.2, padding: 0.05 },
      NATURAL
    );
    expect(focalPointPx).toEqual({ x: 800, y: 600, radius: 120 });
    expect(paddingPx).toBe(30);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Static rendering (streaming: false)
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — static, without a focal point', () => {
  it('renders a native <img> (no QImg) with the src, the alt and the object-fit of the fit', () => {
    const wrapper = mountImage({ alt: 'description', fit: 'contain' });
    const img = wrapper.find('img');
    expect(img.exists()).toBe(true);
    expect(wrapper.findComponent({ name: 'QImg' }).exists()).toBe(false);
    expect(img.attributes('src')).toBe('https://example.com/photo.jpg');
    expect(img.attributes('alt')).toBe('description');
    expect(img.element.style.objectFit).toBe('contain');
    expect(wrapper.find('canvas').exists()).toBe(false);
  });

  it('emits load after the image loads', async () => {
    const wrapper = mountImage({});
    await simulateLoad(wrapper);
    expect(wrapper.emitted('load')).toHaveLength(1);
  });

  it('emits error and shows the error state when the image fails', async () => {
    const wrapper = mountImage({});
    await wrapper.find('img').trigger('error');
    await flushPromises();
    expect(wrapper.emitted('error')).toHaveLength(1);
    expect(wrapper.find('.storytype-focal-image__error').exists()).toBe(true);
    expect(wrapper.text()).toContain('Error loading image');
  });

  it('shows the skeleton while loading and removes it after the load', async () => {
    const wrapper = mountImage({ disableLoadingEffect: false, minimalLoadingDisplayEffect: 0 });
    expect(wrapper.find(SKELETON).exists()).toBe(true);
    expect(wrapper.find(SKELETON).attributes('aria-label')).toBe('Loading image');
    await simulateLoad(wrapper);
    expect(wrapper.find(SKELETON).exists()).toBe(false);
  });
});

/**
 * Regression: an image may mount WITHOUT a focal point and be given one later —
 * a gallery cell that starts as the plain original (`fit: 'contain'`) and then,
 * once the user interacts, shares zoom and focal point with its neighbours.
 * When the `ResizeObserver` was installed only in `onMounted` — under the
 * `needsMeasuring` guard, which is false without a focal point and with a
 * width/height in percentages — that cell never measured its container:
 * `canvasSize` stayed null, the crop pipeline did not run, and the <img> stayed
 * `position: static`. The symptom: `parseFloat(getComputedStyle(img).left)` = NaN.
 */
describe('FocalImage — a focal point that arrives after the mount', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts measuring the container when the focal point shows up', async () => {
    const observed: Element[] = [];
    let triggerMeasurement: (() => void) | null = null;

    class ResizeObserverFake {
      private readonly cb: ResizeObserverCallback;

      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
        triggerMeasurement = () =>
          this.cb(
            [{ contentRect: CANVAS }] as unknown as ResizeObserverEntry[],
            this as unknown as ResizeObserver
          );
      }
      observe(target: Element) {
        observed.push(target);
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', ResizeObserverFake);

    const wrapper = mountImage({ width: '100%', height: '100%' });
    await simulateLoad(wrapper);

    // with no focal point and no size declared in px, there is nothing to measure
    expect(observed).toHaveLength(0);

    await wrapper.setProps({ focalPoint: { x: 0.7, y: 0.65 } as FocalPoint });
    await flushPromises();

    expect(observed).toHaveLength(1);

    expect(triggerMeasurement).not.toBeNull();
    (triggerMeasurement as unknown as () => void)();
    await flushPromises();

    // with the container measured, the pipeline runs and the <img> becomes a positioned crop
    expect(imgStyleOf(wrapper).position).toBe('absolute');
  });
});

/**
 * Regression: an <img> served from the browser cache arrives already `complete`
 * and NEVER fires `load` — the Vue listener is attached afterwards. When the
 * natural dimensions were filled only in the load handler, they stayed null for
 * good: no converted focal point, a crop pipeline with no input, and the crop
 * never happened (the <img> stayed `position: static`, at 100%). The symptom,
 * in a viewer already zoomed in: a `transitionDuration` of '0s', because the
 * transition only exists on the crop branch of the image style.
 */
describe('FocalImage — image already cached at mount (no load event)', () => {
  const descriptors = ['complete', 'naturalWidth', 'naturalHeight'] as const;

  afterEach(() => {
    for (const prop of descriptors) {
      delete (HTMLImageElement.prototype as unknown as Record<string, unknown>)[prop];
    }
  });

  it('reads the natural dimensions at mount instead of waiting for the load', async () => {
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => true,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'naturalWidth', {
      configurable: true,
      get: () => NATURAL.width,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'naturalHeight', {
      configurable: true,
      get: () => NATURAL.height,
    });

    const focalPoint: FocalPoint = { x: 0.7, y: 0.65 };
    const wrapper = mountImage({ focalPoint, fit: 'cover' });
    await flushPromises();

    // with no `trigger('load')` at all: the crop must already be applied
    const style = imgStyleOf(wrapper);
    expect(style.position).toBe('absolute');

    const expected = expectedStyle(focalPoint, 'cover');
    expect(parseFloat(style.left)).toBeCloseTo(expected.left, 1);
    expect(parseFloat(style.top)).toBeCloseTo(expected.top, 1);
  });
});

describe('FocalImage — static, with a focal point', () => {
  it('applies the transform of the pipeline to the <img> (a CSS crop, nothing encoded again)', async () => {
    const focalPoint: FocalPoint = { x: 0.7, y: 0.65 };
    const wrapper = mountImage({ focalPoint, fit: 'cover' });
    await simulateLoad(wrapper);

    const expected = expectedStyle(focalPoint, 'cover');
    const style = imgStyleOf(wrapper);
    expect(parseFloat(style.width)).toBeCloseTo(expected.width, 1);
    expect(parseFloat(style.height)).toBeCloseTo(expected.height, 1);
    expect(parseFloat(style.left)).toBeCloseTo(expected.left, 1);
    expect(parseFloat(style.top)).toBeCloseTo(expected.top, 1);
  });

  it('paints the background of the viewport when viewportSource is intended', async () => {
    const focalPoint: FocalPoint = {
      x: 0,
      y: 0,
      radius: 0.3,
      viewportSource: 'intended',
      background: 'rgb(30, 58, 138)',
    };
    const wrapper = mountImage({ focalPoint, fit: 'contain' });
    await simulateLoad(wrapper);
    const viewport = wrapper.find(VIEWPORT);
    expect((viewport.element as HTMLElement).style.backgroundColor).toBe('rgb(30, 58, 138)');
  });

  it('processes again when the focalPoint changes, with no ghost state', async () => {
    const wrapper = mountImage({ focalPoint: { x: 0.7, y: 0.65 } as FocalPoint, fit: 'cover' });
    await simulateLoad(wrapper);

    await wrapper.setProps({ focalPoint: { x: 0.2, y: 0.2 } });
    await flushPromises();

    const expected = expectedStyle({ x: 0.2, y: 0.2 }, 'cover');
    const style = imgStyleOf(wrapper);
    expect(parseFloat(style.left)).toBeCloseTo(expected.left, 1);
    expect(parseFloat(style.top)).toBeCloseTo(expected.top, 1);
  });

  it('draws the debug overlay when drawFocalPoint is on', async () => {
    const wrapper = mountImage({
      focalPoint: { x: 0.5, y: 0.5 } as FocalPoint,
      drawFocalPoint: true,
    });
    await simulateLoad(wrapper);
    expect(wrapper.find('svg.storytype-focal-image__focal-debug').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Regression — cover leaves no blank space
//
// The original bug ("blank space on the right", a 200×300 canvas not filled)
// came from an older implementation that went through `canvas.toDataURL()`. The
// current architecture (a crop by CSS size and position + the crop pipeline)
// makes it structurally impossible: in `cover` the <img> is scaled to cover the
// whole viewport. This test is the end-to-end guard that was missing — it
// measures the rendered box of the <img> (from the very `style` derived from
// the pipeline) and proves that it covers the whole container, in the exact
// scenario of the bug: a landscape image (1920×1080) inside a portrait
// container (200×300).
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — cover covers the whole viewport (regression)', () => {
  const LANDSCAPE_IMAGE = { width: 1920, height: 1080 };
  const PORTRAIT_CONTAINER = { width: 200, height: 300 };
  // Sub-pixel: the rounding of the scale may leave fractions below 1px.
  const EPS = 0.5;

  async function mountLoaded(focalPoint: FocalPoint) {
    const wrapper = mountImage({
      image: 'https://example.com/landscape.jpg',
      width: PORTRAIT_CONTAINER.width,
      height: PORTRAIT_CONTAINER.height,
      fit: 'cover',
      focalPoint,
    });
    await simulateLoad(wrapper, LANDSCAPE_IMAGE);
    return wrapper;
  }

  function boxOfImg(wrapper: Wrapper) {
    const style = imgStyleOf(wrapper);
    const left = parseFloat(style.left);
    const top = parseFloat(style.top);
    const width = parseFloat(style.width);
    const height = parseFloat(style.height);
    return { left, top, right: left + width, bottom: top + height };
  }

  // The three framings of the original report (top/centre/subject) and the
  // corners, which is where the clamp of the crop could most easily leave a
  // dimension uncovered.
  const cases: [string, FocalPoint][] = [
    ['centre', { x: 0.5, y: 0.5 }],
    ['top', { x: 0.5, y: 0.05 }],
    ['subject (bottom-right)', { x: 0.8, y: 0.85, radius: 0.15 }],
    ['top-left corner', { x: 0, y: 0 }],
    ['bottom-right corner', { x: 1, y: 1 }],
  ];

  it.each(cases)('no blank space with the focal point at the %s', async (_label, focalPoint) => {
    const wrapper = await mountLoaded(focalPoint);
    const box = boxOfImg(wrapper);

    // The <img> has to overflow (or touch) the four edges of the viewport:
    // no part of the container left showing on any side.
    expect(box.left).toBeLessThanOrEqual(EPS);
    expect(box.top).toBeLessThanOrEqual(EPS);
    expect(box.right).toBeGreaterThanOrEqual(PORTRAIT_CONTAINER.width - EPS);
    expect(box.bottom).toBeGreaterThanOrEqual(PORTRAIT_CONTAINER.height - EPS);
  });
});

/**
 * Regression: `setPointerCapture` throws `NotFoundError` when there is no
 * active pointer with that id — which is what happens with a synthetic
 * `PointerEvent` (stories, tests, automation). The capture is best-effort: a
 * failure there must not bring the handler down, or the pan never starts and
 * the error surfaces as unhandled.
 */
describe('FocalImage — pan with setPointerCapture unavailable', () => {
  const noActivePointer = () => {
    throw new DOMException('No active pointer with the given id is found.', 'NotFoundError');
  };

  // `resizable` asks for a ResizeObserver, which jsdom lacks
  beforeEach(() => {
    stubResizeObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not let the pointer-capture error escape the handler', async () => {
    const errors: unknown[] = [];
    const wrapper = mountImage(
      { focalPoint: { x: 0.5, y: 0.5 } as FocalPoint, fit: 'cover', pannable: true },
      { errorHandler: error => errors.push(error) }
    );
    await simulateLoad(wrapper);

    const viewport = wrapper.find(VIEWPORT).element as HTMLElement;
    viewport.setPointerCapture = noActivePointer;

    dispatch(viewport, 'pointerdown', 100, 100);
    await flushPromises();

    expect(errors).toEqual([]);
  });

  it('nor that of the resize handle', async () => {
    const errors: unknown[] = [];
    const wrapper = mountImage({ resizable: true }, { errorHandler: error => errors.push(error) });
    await simulateLoad(wrapper);

    const handle = wrapper.find(`${HANDLE}[data-edge="e"]`).element as HTMLElement;
    handle.setPointerCapture = noActivePointer;

    dispatch(handle, 'pointerdown', 100, 100);
    await flushPromises();

    expect(errors).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Dimensions — declared wins over measured; fluid measures by ResizeObserver
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — canvas dimensions', () => {
  let observed: Observed[];

  beforeEach(() => {
    observed = stubResizeObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('with a numeric width/height it does not observe the container (declared wins)', async () => {
    const wrapper = mountImage({ focalPoint: { x: 0.5, y: 0.5 } as FocalPoint });
    await simulateLoad(wrapper);
    expect(observed).toHaveLength(0);
  });

  it('with a fluid width it measures the container by ResizeObserver and processes with the real size', async () => {
    const focalPoint: FocalPoint = { x: 0.7, y: 0.65 };
    const wrapper = mountImage({ focalPoint, width: '100%', height: 'auto', fit: 'cover' });

    // the observation watcher is flush 'post': it registers after the mount
    await flushPromises();
    expect(observed.length).toBeGreaterThan(0);
    measure(observed[0], { width: 200, height: 200 });
    await flushPromises();
    await simulateLoad(wrapper);

    const expected = expectedStyle(focalPoint, 'cover');
    const style = imgStyleOf(wrapper);
    expect(parseFloat(style.width)).toBeCloseTo(expected.width, 1);
    expect(parseFloat(style.left)).toBeCloseTo(expected.left, 1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Streaming — canvas, no flicker between frames
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — streaming', () => {
  const context = {
    drawImage: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
  };

  beforeEach(() => {
    context.drawImage.mockClear();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D
    );
    vi.stubGlobal(
      'Image',
      class {
        onload: (() => void) | null = null;
        onerror: (() => void) | null = null;
        naturalWidth = NATURAL.width;
        naturalHeight = NATURAL.height;
        width = NATURAL.width;
        height = NATURAL.height;
        set src(_value: string) {
          queueMicrotask(() => this.onload?.());
        }
      }
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders through a canvas and draws the frame', async () => {
    const wrapper = mountImage({ streaming: true });
    expect(wrapper.find('canvas').exists()).toBe(true);
    expect(wrapper.find('img').exists()).toBe(false);
    await flushPromises();
    expect(context.drawImage).toHaveBeenCalled();
    expect(wrapper.emitted('load')).toBeTruthy();
  });

  it('shows no skeleton between frames (a change of image)', async () => {
    const wrapper = mountImage({
      streaming: true,
      disableLoadingEffect: false,
      minimalLoadingDisplayEffect: 0,
    });
    await flushPromises();
    expect(wrapper.find(SKELETON).exists()).toBe(false);

    await wrapper.setProps({ image: 'https://example.com/frame2.jpg' });
    // between the setProps and the load of the next frame, no skeleton at all
    expect(wrapper.find(SKELETON).exists()).toBe(false);
    await flushPromises();
    expect(wrapper.find(SKELETON).exists()).toBe(false);
  });

  it('combines streaming with a focal point, using the crop of the pipeline', async () => {
    const focalPoint: FocalPoint = { x: 0.7, y: 0.65 };
    const wrapper = mountImage({ streaming: true, focalPoint, fit: 'cover' });
    await flushPromises();

    const { focalPointPx, paddingPx } = focalPointToPixels(focalPoint, NATURAL);
    const r = processImage({
      image: { x: 0, y: 0, width: NATURAL.width, height: NATURAL.height },
      focalPoint: focalPointPx,
      padding: paddingPx,
      canvas: CANVAS,
      fit: 'cover',
    });

    expect(context.drawImage).toHaveBeenCalled();
    const calls = context.drawImage.mock.calls;
    const args = calls[calls.length - 1];
    // drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) — source = cropRegion
    expect(args[1]).toBeCloseTo(r.cropRegion.x, 1);
    expect(args[2]).toBeCloseTo(r.cropRegion.y, 1);
    expect(args[3]).toBeCloseTo(r.cropRegion.width, 1);
    expect(args[4]).toBeCloseTo(r.cropRegion.height, 1);
    expect(wrapper.find('canvas').exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Pannable — dragging the image edits the focal point through v-model:focal-point
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — pannable (v-model focal-point)', () => {
  async function drag(wrapper: Wrapper, from: [number, number], to: [number, number]) {
    const el = wrapper.find(VIEWPORT).element;
    dispatch(el, 'pointerdown', from[0], from[1]);
    dispatch(el, 'pointermove', to[0], to[1]);
    await flushPromises();
  }

  it('dragging emits update:focalPoint moved by the inverse of the transform', async () => {
    const focalPoint: FocalPoint = { x: 0.7, y: 0.65, radius: 0.2 };
    const wrapper = mountImage({ focalPoint, fit: 'cover', pannable: true });
    await simulateLoad(wrapper);
    await drag(wrapper, [100, 100], [120, 90]); // dx=+20, dy=-10

    const { focalPointPx, paddingPx } = focalPointToPixels(focalPoint, NATURAL);
    const r = processImage({
      image: { x: 0, y: 0, width: NATURAL.width, height: NATURAL.height },
      focalPoint: focalPointPx,
      padding: paddingPx,
      canvas: CANVAS,
      fit: 'cover',
    });

    expect(wrapper.emitted('update:focalPoint')).toBeTruthy();
    const next = lastFocalPoint(wrapper);
    expect(next.x).toBeCloseTo(focalPoint.x - 20 / r.renderTransform.scaleX / NATURAL.width, 5);
    expect(next.y).toBeCloseTo(focalPoint.y + 10 / r.renderTransform.scaleY / NATURAL.height, 5);
    expect(next.radius).toBe(0.2); // keeps the rest of the focal point
  });

  it('clamps the emitted focal point to [0, 1]', async () => {
    const wrapper = mountImage({
      focalPoint: { x: 0.1, y: 0.1 } as FocalPoint,
      fit: 'cover',
      pannable: true,
    });
    await simulateLoad(wrapper);
    await drag(wrapper, [0, 0], [10000, 10000]);
    const next = lastFocalPoint(wrapper);
    expect(next.x).toBe(0);
    expect(next.y).toBe(0);
  });

  it('without pannable, dragging emits nothing', async () => {
    const wrapper = mountImage({ focalPoint: { x: 0.5, y: 0.5 } as FocalPoint, fit: 'cover' });
    await simulateLoad(wrapper);
    await drag(wrapper, [100, 100], [150, 150]);
    expect(wrapper.emitted('update:focalPoint')).toBeUndefined();
  });

  it('without a focalPoint in cover, the drag starts from the implicit centre', async () => {
    const wrapper = mountImage({ fit: 'cover', pannable: true });
    await simulateLoad(wrapper);
    await drag(wrapper, [100, 100], [130, 100]); // dx=+30
    const coverScale = Math.max(CANVAS.width / NATURAL.width, CANVAS.height / NATURAL.height);
    const next = lastFocalPoint(wrapper);
    expect(next.x).toBeCloseTo(0.5 - 30 / coverScale / NATURAL.width, 5);
    expect(next.y).toBeCloseTo(0.5, 5);
  });

  it('after pointerup the drag emits no more', async () => {
    const wrapper = mountImage({
      focalPoint: { x: 0.5, y: 0.5 } as FocalPoint,
      fit: 'cover',
      pannable: true,
    });
    await simulateLoad(wrapper);
    const el = wrapper.find(VIEWPORT).element;
    await drag(wrapper, [100, 100], [110, 100]);
    dispatch(el, 'pointerup');
    await flushPromises();
    const before = wrapper.emitted('update:focalPoint')?.length;
    expect(before).toBeGreaterThan(0);
    dispatch(el, 'pointermove', 200, 200);
    await flushPromises();
    expect(wrapper.emitted('update:focalPoint')?.length).toBe(before);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// smoothTransition — camera transition (opt-in), only CSS over the same image style
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — smoothTransition (camera transition)', () => {
  const focalPoint: FocalPoint = { x: 0.7, y: 0.65, radius: 0.2 };

  beforeEach(() => {
    // resizable/measuring may ask for a ResizeObserver (which jsdom lacks)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('without the prop, the <img> gets no transition (default false)', async () => {
    const wrapper = mountImage({ focalPoint, fit: 'cover' });
    await simulateLoad(wrapper);
    expect(imgStyleOf(wrapper).transition).toBe('');
  });

  it('with smoothTransition: true it applies a 300ms transition to width/height/left/top', async () => {
    const wrapper = mountImage({ focalPoint, fit: 'cover', smoothTransition: true });
    await simulateLoad(wrapper);
    const transition = imgStyleOf(wrapper).transition;
    for (const prop of ['width', 'height', 'left', 'top']) {
      expect(transition).toContain(`${prop} 300ms`);
    }
  });

  it('with a numeric smoothTransition it uses the duration in ms', async () => {
    const wrapper = mountImage({ focalPoint, fit: 'cover', smoothTransition: 500 });
    await simulateLoad(wrapper);
    expect(imgStyleOf(wrapper).transition).toContain('width 500ms');
  });

  it('the transition only exists on the static path with a focal point', async () => {
    const wrapper = mountImage({ smoothTransition: true }); // no focal point
    await simulateLoad(wrapper);
    expect(imgStyleOf(wrapper).transition).toBe('');
  });

  it('during the pan (pointerdown→pointerup) the transition is suspended — a 1:1 drag', async () => {
    const wrapper = mountImage({
      focalPoint,
      fit: 'cover',
      pannable: true,
      smoothTransition: true,
    });
    await simulateLoad(wrapper);
    const viewport = wrapper.find(VIEWPORT).element;
    const transition = () => imgStyleOf(wrapper).transition;

    expect(transition()).toContain('300ms');

    dispatch(viewport, 'pointerdown', 100, 100);
    await flushPromises();
    expect(transition()).toBe('');

    dispatch(viewport, 'pointerup');
    await flushPromises();
    expect(transition()).toContain('300ms');
  });

  it('during the resize by a handle the transition is suspended', async () => {
    const wrapper = mountImage({
      focalPoint,
      fit: 'cover',
      resizable: true,
      smoothTransition: true,
    });
    await simulateLoad(wrapper);
    const handle = wrapper.find(`${HANDLE}[data-edge="e"]`).element;
    const transition = () => imgStyleOf(wrapper).transition;

    expect(transition()).toContain('300ms');

    dispatch(handle, 'pointerdown', 200, 100);
    await flushPromises();
    expect(transition()).toBe('');

    dispatch(handle, 'pointerup');
    await flushPromises();
    expect(transition()).toContain('300ms');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Resizable — own handles + the measured size wins over the declared one
// ─────────────────────────────────────────────────────────────────────────────

describe('FocalImage — resizable', () => {
  let observed: Observed[];

  beforeEach(() => {
    observed = stubResizeObserver();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  async function dragHandle(
    wrapper: Wrapper,
    edge: string,
    from: [number, number],
    to: [number, number],
    ctrl = false
  ) {
    const el = wrapper.find(`${HANDLE}[data-edge="${edge}"]`).element;
    dispatch(el, 'pointerdown', from[0], from[1]);
    dispatch(el, 'pointermove', to[0], to[1], ctrl);
    dispatch(el, 'pointerup');
    await flushPromises();
  }

  it('renders the 8 handles when resizable (and none otherwise)', () => {
    const withHandles = mountImage({ resizable: true });
    expect(withHandles.findAll(HANDLE)).toHaveLength(8);
    const without = mountImage({});
    expect(without.findAll(HANDLE)).toHaveLength(0);
  });

  it('does not use the native CSS resize (the handles replace it)', () => {
    const wrapper = mountImage({ resizable: true });
    expect(rootOf(wrapper).style.resize).toBe('');
  });

  it('without resizable it keeps maxWidth 100%; with resizable it grows without limit', () => {
    const without = mountImage({});
    expect(rootOf(without).style.maxWidth).toBe('100%');
    const withResize = mountImage({ resizable: true });
    expect(rootOf(withResize).style.maxWidth).toBe('');
  });

  it('the east edge resizes the width only', async () => {
    const wrapper = mountImage({ resizable: true }); // 200×200 declared
    await dragHandle(wrapper, 'e', [200, 100], [250, 100]);
    const el = rootOf(wrapper);
    expect(el.style.width).toBe('250px');
    expect(el.style.height).toBe('200px');
  });

  it('the north edge dragged upwards grows the height only', async () => {
    const wrapper = mountImage({ resizable: true });
    await dragHandle(wrapper, 'n', [100, 0], [100, -30]);
    const el = rootOf(wrapper);
    expect(el.style.height).toBe('230px');
    expect(el.style.width).toBe('200px');
  });

  it('a corner keeps the proportion', async () => {
    const wrapper = mountImage({ resizable: true, width: 200, height: 100 }); // ratio 2:1
    await dragHandle(wrapper, 'se', [200, 100], [300, 100]); // dx=+100 leads
    const el = rootOf(wrapper);
    expect(el.style.width).toBe('300px');
    expect(el.style.height).toBe('150px'); // 300 / 2
  });

  it('ctrl + edge keeps the proportion too', async () => {
    const wrapper = mountImage({ resizable: true, width: 200, height: 100 });
    await dragHandle(wrapper, 'e', [200, 50], [280, 50], true); // ctrl
    const el = rootOf(wrapper);
    expect(el.style.width).toBe('280px');
    expect(el.style.height).toBe('140px');
  });

  it('clamps at the minimum size', async () => {
    const wrapper = mountImage({ resizable: true });
    await dragHandle(wrapper, 'e', [200, 100], [-1000, 100]);
    expect(parseFloat(rootOf(wrapper).style.width)).toBeGreaterThanOrEqual(48);
  });

  it('with position absolute, dragging north/west moves top/left along (it grows upwards/leftwards)', async () => {
    const wrapper = mountImage(
      { width: 200, height: 200, resizable: true },
      { attrs: { style: 'position: absolute; left: 100px; top: 100px;' } }
    );
    await dragHandle(wrapper, 'n', [100, 100], [100, 60]); // 40px upwards
    const el = rootOf(wrapper);
    expect(el.style.height).toBe('240px');
    expect(el.style.top).toBe('60px'); // went up along

    await dragHandle(wrapper, 'w', [100, 150], [50, 150]); // 50px to the left
    expect(el.style.width).toBe('250px');
    expect(el.style.left).toBe('50px');
  });

  it('with resizable, it observes the container even with declared dimensions, and measured wins', async () => {
    const focalPoint: FocalPoint = { x: 0.7, y: 0.65 };
    const wrapper = mountImage({ focalPoint, fit: 'cover', resizable: true });
    // the observation watcher is flush 'post': it registers after the mount
    await flushPromises();
    expect(observed.length).toBeGreaterThan(0);

    // the user resized to 300×300 (≠ the 200×200 declared)
    measure(observed[0], { width: 300, height: 300 });
    await flushPromises();
    await simulateLoad(wrapper);

    const { focalPointPx, paddingPx } = focalPointToPixels(focalPoint, NATURAL);
    const r = processImage({
      image: { x: 0, y: 0, width: NATURAL.width, height: NATURAL.height },
      focalPoint: focalPointPx,
      padding: paddingPx,
      canvas: { width: 300, height: 300 },
      fit: 'cover',
    });
    expect(parseFloat(imgStyleOf(wrapper).width)).toBeCloseTo(
      NATURAL.width * r.renderTransform.scaleX,
      1
    );
  });
});
