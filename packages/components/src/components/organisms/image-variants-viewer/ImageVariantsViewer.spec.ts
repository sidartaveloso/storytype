import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { processImage } from '../../../utils/image-crop';
import { SAMPLE_SCENE, SUBJECT_FOCAL_POINT } from '../../atoms/focal-image/FocalImage.mock';
import type { Dimensions, FocalPoint } from '../../atoms/focal-image/FocalImage.types';
import { focalPointToPixels, SMOOTH_TRANSITION_MS } from '../../atoms/focal-image/FocalImage.types';
import FocalImage from '../../atoms/focal-image/FocalImage.vue';
import {
  generateMockData,
  SAMPLE_SRC,
  SIX_VARIANTS_MOCK,
  TWO_VARIANTS_MOCK,
} from './ImageVariantsViewer.mock';
import type { ImageVariant } from './ImageVariantsViewer.types';
import {
  COMPACT_WIDTH,
  CONTEXT_PADDING,
  clampZoom,
  DEFAULT_VARIANTS,
  IMAGE_VIEWER_LABELS,
  LAYOUT_OPTIONS,
  OVERLAY_AUTO_HIDE_MS,
  radiusToZoom,
  SWIPE_MIN_PX,
  ZOOM_MAX,
  ZOOM_MIN,
  zoomToRadius,
} from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const NATURAL: Dimensions = { width: SAMPLE_SCENE.width, height: SAMPLE_SCENE.height };
const NATURAL_RATIO = `${NATURAL.width} / ${NATURAL.height}`;
const AREA = { width: 600, height: 400 };
const IMAGE_BOUNDS = { x: 0, y: 0, width: NATURAL.width, height: NATURAL.height };
const SRC = SAMPLE_SRC;
const LABEL = 'Balloon 07';

const ROOT = 'storytype-image-variants-viewer';
const STRIP_ITEM = 'storytype-thumbnail-strip__item';

type Wrapper = ReturnType<typeof mountViewer>;

let observed: { el: Element; cb: ResizeObserverCallback }[];

beforeEach(() => {
  observed = [];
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
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountViewer(props: Record<string, unknown> = {}) {
  return mount(ImageVariantsViewer, {
    props: {
      images: [{ id: 'img-1', src: SRC, focalPoint: { ...SUBJECT_FOCAL_POINT } as FocalPoint }],
      label: LABEL,
      ...props,
    },
  });
}

/** Calls the ResizeObserver callback registered for `el` with the given entry */
function notifyResize(el: Element, entry: Record<string, unknown>) {
  const registered = observed.find(o => o.el === el);
  expect(registered).toBeDefined();
  registered?.cb(
    [{ target: el, ...entry } as unknown as ResizeObserverEntry],
    undefined as unknown as ResizeObserver
  );
}

/** Feeds the ResizeObserver of the organism with the size of the main area */
async function measureArea(wrapper: Wrapper) {
  await flushPromises(); // the observation watchers (flush post) register after the mount
  const area = wrapper.find(`.${ROOT}__area`).element;
  notifyResize(area, { contentRect: AREA });
  await flushPromises();
}

async function measureBody(wrapper: Wrapper, width = 900) {
  await flushPromises();
  const body = wrapper.find(`.${ROOT}__body`).element;
  notifyResize(body, { contentRect: { width, height: 0 } });
  await flushPromises();
}

async function measureRoot(wrapper: Wrapper, width: number, height = 500) {
  await flushPromises(); // the observation watchers (flush post) register after the mount
  const root = wrapper.element;
  notifyResize(root, {
    contentRect: { width, height },
    borderBoxSize: [{ blockSize: height, inlineSize: width }],
  });
  await flushPromises();
}

/** Simulates the load of the main <img> with known natural dimensions */
async function simulateMainLoad(wrapper: Wrapper) {
  const img = wrapper.find(`.${ROOT}__area img`);
  expect(img.exists()).toBe(true);
  Object.defineProperty(img.element, 'naturalWidth', { value: NATURAL.width });
  Object.defineProperty(img.element, 'naturalHeight', { value: NATURAL.height });
  await img.trigger('load');
  await flushPromises();
}

async function mountReady(props: Record<string, unknown> = {}) {
  const wrapper = mountViewer(props);
  await measureArea(wrapper);
  await simulateMainLoad(wrapper);
  return wrapper;
}

/** [0] = the main image; [1..N] = the thumbnails, in the order of the variants */
function atoms(wrapper: Wrapper) {
  return wrapper.findAllComponents(FocalImage);
}

function atomAt(wrapper: Wrapper, index: number) {
  const atom = atoms(wrapper)[index];
  if (!atom) throw new Error(`there is no FocalImage at position ${index}`);
  return atom;
}

function mainAtom(wrapper: Wrapper) {
  return atomAt(wrapper, 0);
}

function indexOfVariant(id: string, variants: readonly ImageVariant[] = DEFAULT_VARIANTS) {
  const index = variants.findIndex(v => v.id === id);
  if (index < 0) throw new Error(`unknown variant "${id}"`);
  return index;
}

function thumbnailAtom(wrapper: Wrapper, variant: string) {
  return atomAt(wrapper, indexOfVariant(variant) + 1);
}

function zoomLevel(wrapper: Wrapper) {
  return wrapper.find(`.${ROOT}__zoom-level`).text();
}

function areaEl(wrapper: Wrapper) {
  return wrapper.find(`.${ROOT}__area`).element as HTMLElement;
}

/**
 * The CSS filter in force on an element. The DOM of the test environment does
 * not know the `filter` property, so the renderer writes it under its
 * prefixed name — a browser answers on the first one.
 */
function filterOf(el: Element): string {
  const style = (el as HTMLElement).style;
  return style.filter || style.getPropertyValue('-webkit-filter');
}

function bodyEl(wrapper: Wrapper) {
  return wrapper.find(`.${ROOT}__body`).element as HTMLElement;
}

/** The arguments of the last emission of an event (undefined when it never fired) */
function lastEmitted(wrapper: Wrapper, event: string): unknown[] | undefined {
  return wrapper.emitted(event)?.at(-1);
}

function emittedCount(wrapper: Wrapper, event: string): number {
  return wrapper.emitted(event)?.length ?? 0;
}

function turnWheel(
  el: Element,
  opts: {
    deltaY: number;
    ctrlKey?: boolean;
    metaKey?: boolean;
    clientX?: number;
    clientY?: number;
  }
) {
  const event = new WheelEvent('wheel', {
    deltaY: opts.deltaY,
    ctrlKey: opts.ctrlKey ?? false,
    metaKey: opts.metaKey ?? false,
    clientX: opts.clientX ?? 0,
    clientY: opts.clientY ?? 0,
    bubbles: true,
    cancelable: true,
  });
  const notCancelled = el.dispatchEvent(event);
  return { defaultPrevented: !notCancelled };
}

function doubleClick(el: Element, x = 0, y = 0) {
  el.dispatchEvent(new MouseEvent('dblclick', { clientX: x, clientY: y, bubbles: true }));
}

/** Oracle: which point of the image (px) is under the cursor, given the focal point of the atom */
function imagePointUnder(focalPoint: FocalPoint, cursor: { x: number; y: number }) {
  const { focalPointPx, paddingPx } = focalPointToPixels(focalPoint, NATURAL);
  const r = processImage({
    image: IMAGE_BOUNDS,
    focalPoint: focalPointPx,
    padding: paddingPx,
    canvas: AREA,
    fit: 'cover',
  });
  const t = r.renderTransform;
  const c = r.cropRegion;
  return {
    x: c.x + (cursor.x - t.offsetX) / t.scaleX,
    y: c.y + (cursor.y - t.offsetY) / t.scaleY,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// The zoom ⇔ radius derivation — pure functions
// ─────────────────────────────────────────────────────────────────────────────

describe('zoomToRadius / radiusToZoom / clampZoom', () => {
  it('derives the radius from the zoom level: radius = 0.5/(N/100)', () => {
    expect(zoomToRadius(100)).toBe(0.5);
    expect(zoomToRadius(200)).toBe(0.25);
    expect(zoomToRadius(400)).toBe(0.125);
    expect(zoomToRadius(500)).toBe(0.1);
  });

  it('inverts to the zoom level on the valid step', () => {
    expect(radiusToZoom(0.5)).toBe(100);
    expect(radiusToZoom(0.25)).toBe(200);
    expect(radiusToZoom(0.1)).toBe(500);
    // 50/0.14 ≈ 357.14 → step of 10 → 360
    expect(radiusToZoom(0.14)).toBe(360);
    // below the minimum of the radius → clamps at ZOOM_MAX
    expect(radiusToZoom(0.05)).toBe(ZOOM_MAX);
    // a giant radius → clamps at ZOOM_MIN
    expect(radiusToZoom(3)).toBe(ZOOM_MIN);
  });

  it('clampZoom rounds to the step of 10 and holds within [100, 500]', () => {
    expect(clampZoom(212)).toBe(210);
    expect(clampZoom(215)).toBe(220);
    expect(clampZoom(45)).toBe(100);
    expect(clampZoom(1000)).toBe(500);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Structure — ONE image, the variants as presets of the atom
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — structure', () => {
  it('every variant renders the SAME src (never a second image, never a canvas)', () => {
    const wrapper = mountViewer();
    const imgs = wrapper.findAll('img');
    expect(imgs).toHaveLength(5); // the main one + 4 thumbnails
    for (const img of imgs) expect(img.attributes('src')).toBe(SRC);
    expect(wrapper.find('canvas').exists()).toBe(false);
  });

  it('without title and without label, the header shows only the controls', () => {
    const wrapper = mountViewer({ label: undefined });
    expect(wrapper.find(`.${ROOT}__titles`).exists()).toBe(false);
    expect(wrapper.find(`.${ROOT}__zoom-level`).exists()).toBe(true);
    expect(wrapper.find(`.${ROOT}__layout-picker`).exists()).toBe(true);
    expect(wrapper.text()).toContain(IMAGE_VIEWER_LABELS.imagePreserved);
  });

  it('title and label are opt-in: they render only when given', () => {
    const wrapper = mountViewer({ title: 'Picture of the record' }); // mountViewer already passes label
    expect(wrapper.text()).toContain('Picture of the record');
    expect(wrapper.text()).toContain(LABEL);
    const onlyControls = mountViewer({ label: undefined });
    expect(onlyControls.text()).not.toContain('Picture of the record');
    expect(onlyControls.text()).not.toContain('Balloon');
  });

  it('the main area takes the natural proportion of the image and keeps it between variants', async () => {
    const wrapper = mountViewer();
    const area = () => areaEl(wrapper);
    // before the load, a stable provisional proportion (it does not collapse)
    expect(area().style.aspectRatio).toBe('3 / 2');
    await simulateMainLoad(wrapper);
    expect(area().style.aspectRatio).toBe(NATURAL_RATIO);

    // switching variants does NOT change the size of the container
    const thumbnails = wrapper.findAll(`.${STRIP_ITEM}`);
    for (const t of thumbnails) {
      await t.trigger('click');
      expect(area().style.aspectRatio).toBe(NATURAL_RATIO);
    }
  });

  it('in the immersive layout the area imposes no proportion (flex takes the room) and it comes back on leaving', async () => {
    const wrapper = mountViewer();
    await simulateMainLoad(wrapper);
    await wrapper.setProps({ layout: 'immersive' });
    expect(areaEl(wrapper).style.aspectRatio).toBe('');
    await wrapper.setProps({ layout: 'focus' });
    expect(areaEl(wrapper).style.aspectRatio).toBe(NATURAL_RATIO);
  });

  it('generateMockData produces props with the sample picture and the focal point of its subject', () => {
    const mock = generateMockData();
    expect(mock.props.images[0]?.src).toBe(SRC);
    expect(mock.props.images[0]?.focalPoint).toMatchObject({
      x: SUBJECT_FOCAL_POINT.x,
      y: SUBJECT_FOCAL_POINT.y,
    });
  });

  it('starts at 100%: fit contain, no focal point, no pan', () => {
    const wrapper = mountViewer();
    const main = mainAtom(wrapper);
    expect(zoomLevel(wrapper)).toBe('100%');
    expect(main.props('fit')).toBe('contain');
    expect(main.props('focalPoint')).toBeUndefined();
    expect(main.props('pannable')).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Variants — presets of the atom over the same src
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — variants (thumbnails)', () => {
  it('thumbnails are presets: original with no focal point, context with breathing room, detail tight, contrast = detail + filter', () => {
    const wrapper = mountViewer();

    const original = thumbnailAtom(wrapper, 'original');
    expect(original.props('focalPoint')).toBeUndefined();
    expect(original.props('fit')).toBe('contain');

    const context = thumbnailAtom(wrapper, 'context');
    expect(context.props('focalPoint')).toMatchObject({
      x: SUBJECT_FOCAL_POINT.x,
      y: SUBJECT_FOCAL_POINT.y,
      padding: CONTEXT_PADDING,
    });

    const detail = thumbnailAtom(wrapper, 'detail');
    expect(detail.props('focalPoint')).toMatchObject({
      x: SUBJECT_FOCAL_POINT.x,
      y: SUBJECT_FOCAL_POINT.y,
      radius: SUBJECT_FOCAL_POINT.radius,
    });
    expect(detail.props('fit')).toBe('cover');

    const contrast = thumbnailAtom(wrapper, 'contrast');
    expect(contrast.props('focalPoint')).toMatchObject({
      x: SUBJECT_FOCAL_POINT.x,
      y: SUBJECT_FOCAL_POINT.y,
      radius: SUBJECT_FOCAL_POINT.radius,
    });
    const contrastThumbnail = wrapper.find('[data-id="contrast"]');
    expect(contrastThumbnail.find(`.${ROOT}__thumbnail-image`).attributes('style')).toContain(
      'contrast'
    );
  });

  it('selecting Detail applies the focal point of the subject + the zoom derived from the radius', async () => {
    const wrapper = await mountReady();
    await wrapper.find('[data-id="detail"]').trigger('click');

    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius); // 310
    expect(zoomLevel(wrapper)).toBe(`${expectedZoom}%`);

    const main = mainAtom(wrapper);
    const focal = main.props('focalPoint') as FocalPoint;
    expect(focal.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
    expect(focal.y).toBeCloseTo(SUBJECT_FOCAL_POINT.y, 5);
    expect(focal.radius).toBeCloseTo(zoomToRadius(expectedZoom), 5);
    expect(main.props('fit')).toBe('cover');
    expect(main.props('pannable')).toBe(true);

    expect(wrapper.find('[data-id="detail"]').classes()).toContain(`${STRIP_ITEM}--selected`);
    expect(lastEmitted(wrapper, 'variant')).toEqual(['detail']);
  });

  it('selecting Context uses the radius + the padding of the breathing room in the derivation of the zoom', async () => {
    const wrapper = await mountReady();
    await wrapper.find('[data-id="context"]').trigger('click');
    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius + CONTEXT_PADDING); // 140
    expect(zoomLevel(wrapper)).toBe(`${expectedZoom}%`);
  });

  it('selecting Contrast applies the same crop of Detail + the CSS contrast filter', async () => {
    const wrapper = await mountReady();
    await wrapper.find('[data-id="contrast"]').trigger('click');

    expect(zoomLevel(wrapper)).toBe(`${radiusToZoom(SUBJECT_FOCAL_POINT.radius)}%`);
    expect(filterOf(areaEl(wrapper))).toContain('contrast');
  });

  it('selecting Original goes back to 100% (the whole image, no focal point, no filter)', async () => {
    const wrapper = await mountReady();
    await wrapper.find('[data-id="contrast"]').trigger('click');
    await wrapper.find('[data-id="original"]').trigger('click');

    expect(zoomLevel(wrapper)).toBe('100%');
    const main = mainAtom(wrapper);
    expect(main.props('focalPoint')).toBeUndefined();
    expect(main.props('fit')).toBe('contain');
    expect(filterOf(areaEl(wrapper))).toBe('');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Filters — non-destructive CSS on the wrapper of the atom
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — filters', () => {
  it('Grayscale applies grayscale through CSS on the wrapper (non-destructive)', async () => {
    const wrapper = mountViewer();
    await wrapper.find('[data-filter="grayscale"]').trigger('click');
    expect(filterOf(areaEl(wrapper))).toContain('grayscale');
    expect(lastEmitted(wrapper, 'filter')).toEqual(['grayscale']);
  });

  it('Contrast applies contrast through CSS', async () => {
    const wrapper = mountViewer();
    await wrapper.find('[data-filter="contrast"]').trigger('click');
    expect(filterOf(areaEl(wrapper))).toContain('contrast');
  });

  it('Sharpen uses an SVG feConvolveMatrix through filter: url(#...)', async () => {
    const wrapper = mountViewer();
    await wrapper.find('[data-filter="sharpen"]').trigger('click');

    const filter = filterOf(areaEl(wrapper));
    const id = /url\(["']?#([^"')]+)["']?\)/.exec(filter)?.[1];
    expect(id).toBeTruthy();

    const def = wrapper.find(`svg filter[id="${id}"]`);
    expect(def.exists()).toBe(true);
    expect(def.find('feConvolveMatrix').exists()).toBe(true);
  });

  it('Original removes the filter', async () => {
    const wrapper = mountViewer();
    await wrapper.find('[data-filter="grayscale"]').trigger('click');
    await wrapper.find('[data-filter="original"]').trigger('click');
    expect(filterOf(areaEl(wrapper))).toBe('');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Zoom by scroll — Ctrl/⌘, scroll capture, limits and steps
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — zoom by scroll', () => {
  it('Ctrl+scroll up zooms in a step of 10% and becomes a gesture (preventDefault)', async () => {
    const wrapper = await mountReady();
    const r = turnWheel(areaEl(wrapper), {
      deltaY: -100,
      ctrlKey: true,
      clientX: 300,
      clientY: 200,
    });
    await flushPromises();

    expect(r.defaultPrevented).toBe(true);
    expect(zoomLevel(wrapper)).toBe('110%');
    expect(lastEmitted(wrapper, 'zoom')).toEqual([110]);

    const main = mainAtom(wrapper);
    const focal = main.props('focalPoint') as FocalPoint;
    expect(focal.radius).toBeCloseTo(zoomToRadius(110), 5);
    expect(main.props('fit')).toBe('cover');
    expect(main.props('pannable')).toBe(true);
  });

  it('⌘+scroll (metaKey) zooms too', async () => {
    const wrapper = await mountReady();
    turnWheel(areaEl(wrapper), { deltaY: -100, metaKey: true, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('110%');
  });

  it('a plain scroll does NOT zoom nor block the scrolling of the page', async () => {
    const wrapper = await mountReady();
    const r = turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(r.defaultPrevented).toBe(false);
    expect(zoomLevel(wrapper)).toBe('100%');
    expect(mainAtom(wrapper).props('focalPoint')).toBeUndefined();
  });

  it('after a click on the image the scroll drives the zoom directly; Esc gives it back to the page', async () => {
    const wrapper = await mountReady();
    await wrapper.find(`.${ROOT}__area`).trigger('click');

    turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('110%');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();

    const r = turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(r.defaultPrevented).toBe(false);
    expect(zoomLevel(wrapper)).toBe('110%'); // it did not change
  });

  it('a click outside the organism gives the scroll back to the page', async () => {
    const wrapper = await mountReady();
    await wrapper.find(`.${ROOT}__area`).trigger('click');

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();

    turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('respects the limits 100–500%', async () => {
    const wrapper = await mountReady();
    const el = areaEl(wrapper);

    // downwards from 100: it stays at 100
    turnWheel(el, { deltaY: 100, ctrlKey: true, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('100%');

    // 45 steps of 10 → clamps at 500
    for (let i = 0; i < 45; i++) {
      turnWheel(el, { deltaY: -100, ctrlKey: true, clientX: 300, clientY: 200 });
    }
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe(`${ZOOM_MAX}%`);

    turnWheel(el, { deltaY: -100, ctrlKey: true, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe(`${ZOOM_MAX}%`);
  });

  it('the zoom is centred on the cursor: the point of the image under the cursor stays under it', async () => {
    // a central focal point for the interior case (no clamp at the edges)
    const wrapper = await mountReady({
      images: [
        { id: 'img-1', src: SRC, focalPoint: { x: 0.5, y: 0.5, radius: 0.2 } as FocalPoint },
      ],
    });
    doubleClick(areaEl(wrapper), 300, 200); // 100 → 200%
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('200%');

    const cursor = { x: 450, y: 100 };
    const before = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    const pointBefore = imagePointUnder(before, cursor);

    turnWheel(areaEl(wrapper), {
      deltaY: -100,
      ctrlKey: true,
      clientX: cursor.x,
      clientY: cursor.y,
    });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('210%');

    const after = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    expect(after.radius).toBeCloseTo(zoomToRadius(210), 5);
    const pointAfter = imagePointUnder(after, cursor);
    expect(pointAfter.x).toBeCloseTo(pointBefore.x, 0);
    expect(pointAfter.y).toBeCloseTo(pointBefore.y, 0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Double click, Restore and pan
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — double click, restore and pan', () => {
  it('a double click toggles 100% ↔ 200%', async () => {
    const wrapper = await mountReady();
    doubleClick(areaEl(wrapper));
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('200%');

    doubleClick(areaEl(wrapper));
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('a double click with zoom ≠ 100% goes back to 100%', async () => {
    const wrapper = await mountReady();
    await wrapper.find('[data-id="detail"]').trigger('click'); // 310%
    doubleClick(areaEl(wrapper));
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('Restore goes back to 100% and recentres on the focal point of the subject', async () => {
    const wrapper = await mountReady();
    doubleClick(areaEl(wrapper)); // 200%
    await flushPromises();

    // a pan moves the focal point far from the subject
    mainAtom(wrapper).vm.$emit('update:focalPoint', { x: 0.3, y: 0.9, radius: 0.25 });
    await flushPromises();

    await wrapper.find(`.${ROOT}__restore`).trigger('click');
    expect(zoomLevel(wrapper)).toBe('100%');
    expect(mainAtom(wrapper).props('focalPoint')).toBeUndefined();

    // the next zoom starts from the focal point of the subject (recentred)
    doubleClick(areaEl(wrapper));
    await flushPromises();
    const focal = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    expect(focal.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
    expect(focal.y).toBeCloseTo(SUBJECT_FOCAL_POINT.y, 5);
  });

  it('a drag (pannable) edits the focal point through v-model:focal-point; the radius is still derived from the zoom', async () => {
    const wrapper = await mountReady();
    doubleClick(areaEl(wrapper)); // 200%
    await flushPromises();
    expect(mainAtom(wrapper).props('pannable')).toBe(true);

    mainAtom(wrapper).vm.$emit('update:focalPoint', { x: 0.4, y: 0.3, radius: 0.999 });
    await flushPromises();

    const focal = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    expect(focal.x).toBeCloseTo(0.4, 5);
    expect(focal.y).toBeCloseTo(0.3, 5);
    // no ghost state: the radius ALWAYS comes from the derivation of the zoom
    expect(focal.radius).toBeCloseTo(zoomToRadius(200), 5);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Full screen — Fullscreen API
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — full screen', () => {
  let fullscreenEl: Element | null;
  let requestMock: ReturnType<typeof vi.fn>;
  let exitMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fullscreenEl = null;
    requestMock = vi.fn().mockResolvedValue(undefined);
    exitMock = vi.fn().mockImplementation(() => {
      fullscreenEl = null;
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: requestMock,
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      writable: true,
      value: exitMock,
    });
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => fullscreenEl,
    });
  });

  it('the button of the header asks for fullscreen; in full screen the scroll ALWAYS drives the zoom', async () => {
    const wrapper = await mountReady();
    await wrapper.find(`.${ROOT}__fullscreen`).trigger('click');
    expect(requestMock).toHaveBeenCalledTimes(1);

    // the browser confirms the entry into full screen
    fullscreenEl = wrapper.element;
    document.dispatchEvent(new Event('fullscreenchange'));
    await flushPromises();
    expect(lastEmitted(wrapper, 'fullscreen')).toEqual([true]);

    const r = turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(r.defaultPrevented).toBe(true);
    expect(zoomLevel(wrapper)).toBe('110%');
  });

  it('leaving full screen emits fullscreen=false and gives the scroll back to the page', async () => {
    const wrapper = await mountReady();
    fullscreenEl = wrapper.element;
    document.dispatchEvent(new Event('fullscreenchange'));
    await flushPromises();

    await wrapper.find(`.${ROOT}__fullscreen`).trigger('click');
    expect(exitMock).toHaveBeenCalledTimes(1);
    await flushPromises();
    expect(lastEmitted(wrapper, 'fullscreen')).toEqual([false]);

    const r = turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(r.defaultPrevented).toBe(false);
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('full screen reuses the overlay chrome of the immersive layout (with no duplicate)', async () => {
    const wrapper = await mountReady();
    expect(wrapper.find(`.${ROOT}__header`).classes()).not.toContain(`${ROOT}__overlay`);

    fullscreenEl = wrapper.element;
    document.dispatchEvent(new Event('fullscreenchange'));
    await flushPromises();

    // the SAME header becomes the overlay — no second chrome is created
    const headers = wrapper.findAll(`.${ROOT}__header`);
    expect(headers).toHaveLength(1);
    expect(headers[0]?.classes()).toContain(`${ROOT}__overlay`);
    expect(wrapper.find(`.${ROOT}__filters`).classes()).toContain(`${ROOT}__overlay`);
    expect(wrapper.classes()).toContain(`${ROOT}--immersive`);

    // leaving full screen gives the fixed chrome back
    fullscreenEl = null;
    document.dispatchEvent(new Event('fullscreenchange'));
    await flushPromises();
    expect(wrapper.find(`.${ROOT}__header`).classes()).not.toContain(`${ROOT}__overlay`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Layouts — the picker + v-model:layout
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — layout picker', () => {
  it('renders the 4 options in the header, with aria-label and the active one highlighted (default focus)', () => {
    const wrapper = mountViewer();

    const picker = wrapper.find(`.${ROOT}__layout-picker`);
    expect(picker.exists()).toBe(true);
    expect(picker.attributes('aria-label')).toBeTruthy();

    const buttons = wrapper.findAll(`.${ROOT}__layout`);
    expect(buttons).toHaveLength(LAYOUT_OPTIONS.length);
    for (const button of buttons) expect(button.attributes('aria-label')).toBeTruthy();

    const active = wrapper.find('[data-layout="focus"]');
    expect(active.classes()).toContain(`${ROOT}__layout--selected`);
    expect(active.attributes('aria-pressed')).toBe('true');
  });

  it('changing the layout through the picker emits update:layout and applies the layout', async () => {
    const wrapper = mountViewer();
    await wrapper.find('[data-layout="gallery"]').trigger('click');

    expect(lastEmitted(wrapper, 'update:layout')).toEqual(['gallery']);
    expect(wrapper.classes()).toContain(`${ROOT}--gallery`);
    expect(wrapper.find('[data-layout="gallery"]').classes()).toContain(
      `${ROOT}__layout--selected`
    );
  });

  it('the layout prop sets the initial one and outside changes (v-model) are reflected', async () => {
    const wrapper = mountViewer({ layout: 'focus-side' });
    expect(wrapper.classes()).toContain(`${ROOT}--focus-side`);

    await wrapper.setProps({ layout: 'immersive' });
    expect(wrapper.classes()).toContain(`${ROOT}--immersive`);
    expect(wrapper.classes()).not.toContain(`${ROOT}--focus-side`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// The focus-side layout — thumbnails in a column on the right
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Collection: the WINDOW belongs to the component, not to the picture
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — a stable window in the collection', () => {
  /** Simulates the load of the main image with arbitrary dimensions (redefinable) */
  async function loadMainWith(wrapper: Wrapper, natural: Dimensions) {
    // the current layer is the last one: the previous one is still running the leave of the Transition
    const img = wrapper.findAll(`.${ROOT}__layer img`).at(-1);
    if (!img) throw new Error('there is no main image to load');
    expect(img.exists()).toBe(true);
    Object.defineProperty(img.element, 'naturalWidth', {
      value: natural.width,
      configurable: true,
    });
    Object.defineProperty(img.element, 'naturalHeight', {
      value: natural.height,
      configurable: true,
    });
    await img.trigger('load');
    await flushPromises();
  }

  const LANDSCAPE: Dimensions = { width: 1920, height: 1080 };
  const PORTRAIT: Dimensions = { width: 900, height: 1600 };

  it('changing picture does NOT resize the card: the proportion is the one of the first measure', async () => {
    const wrapper = mountViewer({
      images: [
        { id: 'a', src: '/a.jpg' },
        { id: 'b', src: '/b.jpg' },
      ],
    });
    await measureArea(wrapper);
    await measureBody(wrapper, 900);
    await loadMainWith(wrapper, LANDSCAPE);

    const heightBefore = bodyEl(wrapper).style.height;
    const proportionBefore = areaEl(wrapper).style.aspectRatio;
    expect(heightBefore).toBe(`${Math.round(900 / (1920 / 1080))}px`);

    // the second picture is a portrait: with no anchor, the card would jump from ~506px to 1600
    await wrapper.setProps({ index: 1 });
    await loadMainWith(wrapper, PORTRAIT);

    expect(bodyEl(wrapper).style.height).toBe(heightBefore);
    expect(areaEl(wrapper).style.aspectRatio).toBe(proportionBefore);
  });

  it('a new list (another item opened) recomputes the window instead of inheriting the old one', async () => {
    const wrapper = mountViewer({ images: [{ id: 'a', src: '/a.jpg' }] });
    await measureArea(wrapper);
    await measureBody(wrapper, 900);
    await loadMainWith(wrapper, LANDSCAPE);

    await wrapper.setProps({ images: [{ id: 'z', src: '/z.jpg' }] });
    await loadMainWith(wrapper, PORTRAIT);

    expect(bodyEl(wrapper).style.height).toBe(`${Math.round(900 / (900 / 1600))}px`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Fixed height: the component fits wherever whoever uses it says, in any layout
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — fixed height (the height prop)', () => {
  const rootStyle = (w: Wrapper) => (w.element as HTMLElement).style;
  const bodyStyle = (w: Wrapper) => bodyEl(w).style;

  it('without height, the window comes from the image (the usual behaviour)', async () => {
    const wrapper = mountViewer();
    await measureBody(wrapper, 900);
    await measureArea(wrapper);
    await simulateMainLoad(wrapper);

    expect(rootStyle(wrapper).height).toBe('');
    expect(bodyStyle(wrapper).height).not.toBe('');
  });

  it('with height, the root receives the height and the body flows inside it', async () => {
    const wrapper = mountViewer({ height: '640px' });
    await measureBody(wrapper, 900);
    await measureArea(wrapper);
    await simulateMainLoad(wrapper);

    expect(wrapper.classes()).toContain(`${ROOT}--fixed-height`);
    expect(rootStyle(wrapper).height).toBe('640px');
    // the height of the body is no longer derived from the proportion of the image
    expect(bodyStyle(wrapper).height).toBe('');
    // and the area imposes no proportion: the image goes in contain into whatever is left
    expect(areaEl(wrapper).style.aspectRatio).toBe('');
  });

  it('the height does not change when switching layout — focus, side, gallery and immersive', async () => {
    const wrapper = mountViewer({ height: '100%' });
    await measureBody(wrapper, 900);

    for (const layout of LAYOUT_OPTIONS) {
      await wrapper.setProps({ layout });
      await flushPromises();
      expect(rootStyle(wrapper).height).toBe('100%');
    }
  });

  it('in focus-side the area keeps the proportion: it is what gives the column its width', async () => {
    const wrapper = mountViewer({ height: '640px', layout: 'focus-side' });
    await measureArea(wrapper);
    await simulateMainLoad(wrapper);

    expect(areaEl(wrapper).style.aspectRatio).toBe(NATURAL_RATIO);
  });

  it('the fixed height wins over the pin of the immersive layout', async () => {
    const wrapper = mountViewer({ height: '560px' });
    await measureRoot(wrapper, 900, 800); // a "stable" sample the immersive layout would pin

    await wrapper.setProps({ layout: 'immersive' });
    await flushPromises();

    expect(rootStyle(wrapper).height).toBe('560px');
  });
});

describe('ImageVariantsViewer — the focus-side layout', () => {
  it('focus and focus-side keep EXACTLY the same window height (body)', async () => {
    const wrapper = await mountReady();
    await measureBody(wrapper, 900);

    // a single formula: width/proportion of the image (the strips float over it)
    const expected = `${Math.round(900 / (NATURAL.width / NATURAL.height))}px`;
    expect(bodyEl(wrapper).style.height).toBe(expected);

    await wrapper.setProps({ layout: 'focus-side' });
    expect(bodyEl(wrapper).style.height).toBe(expected);
  });

  it('gallery and immersive impose no height on the body', async () => {
    const wrapper = await mountReady();
    await measureBody(wrapper, 900);
    await wrapper.setProps({ layout: 'immersive' });
    expect(bodyEl(wrapper).style.height).toBe('');
    await wrapper.setProps({ layout: 'gallery' });
    expect(bodyEl(wrapper).style.height).toBe('');
  });

  it('keeps the main image + 4 thumbnails, with the body marked for the side column', () => {
    const wrapper = mountViewer({ layout: 'focus-side' });

    expect(wrapper.classes()).toContain(`${ROOT}--focus-side`);
    const body = wrapper.find(`.${ROOT}__body`);
    expect(body.exists()).toBe(true);
    expect(body.find(`.${ROOT}__area`).exists()).toBe(true);
    expect(body.find(`.${ROOT}__strip--variants`).exists()).toBe(true);
    expect(wrapper.findAll('img')).toHaveLength(5); // the main one + 4 thumbnails, the same src
  });

  it('zoom by Ctrl+scroll keeps working', async () => {
    const wrapper = await mountReady({ layout: 'focus-side' });
    turnWheel(areaEl(wrapper), { deltaY: -100, ctrlKey: true, clientX: 300, clientY: 200 });
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('110%');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// The gallery layout — 4 large variants, zoom/pan synced
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — the gallery layout', () => {
  function cell(wrapper: Wrapper, v: string) {
    return wrapper.find(`[data-cell="${v}"]`);
  }

  /** In the gallery the atoms are the 4 cells, in the order of the variants */
  function cellAtom(wrapper: Wrapper, v: string) {
    return atomAt(wrapper, indexOfVariant(v));
  }

  it('no main image: the 4 variants large in a grid, with labels, the SAME src, never a canvas', () => {
    const wrapper = mountViewer({ layout: 'gallery' });

    expect(wrapper.find(`.${ROOT}__area`).exists()).toBe(false);
    expect(wrapper.find(`.${ROOT}__strip--variants`).exists()).toBe(false);

    const grid = wrapper.find(`.${ROOT}__gallery`);
    expect(grid.exists()).toBe(true);
    const cells = wrapper.findAll('[data-cell]');
    expect(cells).toHaveLength(4);

    const imgs = wrapper.findAll('img');
    expect(imgs).toHaveLength(4);
    for (const img of imgs) expect(img.attributes('src')).toBe(SRC);
    expect(wrapper.find('canvas').exists()).toBe(false);

    expect(wrapper.text()).toContain(IMAGE_VIEWER_LABELS.variants.original);
    expect(wrapper.text()).toContain(IMAGE_VIEWER_LABELS.variants.context);
    expect(wrapper.text()).toContain(IMAGE_VIEWER_LABELS.variants.detail);
    expect(wrapper.text()).toContain(IMAGE_VIEWER_LABELS.variants.contrast);
  });

  it('at rest each cell shows the preset of its variant (to compare without clicking)', () => {
    const wrapper = mountViewer({ layout: 'gallery' });

    const original = cellAtom(wrapper, 'original');
    expect(original.props('focalPoint')).toBeUndefined();
    expect(original.props('fit')).toBe('contain');

    const detail = cellAtom(wrapper, 'detail');
    expect(detail.props('focalPoint')).toMatchObject({
      x: SUBJECT_FOCAL_POINT.x,
      y: SUBJECT_FOCAL_POINT.y,
      radius: SUBJECT_FOCAL_POINT.radius,
    });
    expect(detail.props('fit')).toBe('cover');

    const context = cellAtom(wrapper, 'context');
    expect(context.props('focalPoint')).toMatchObject({ padding: CONTEXT_PADDING });

    // contrast = the same crop of detail + the CSS filter on the wrapper of the image
    expect(cell(wrapper, 'contrast').find(`.${ROOT}__cell-image`).attributes('style')).toContain(
      'contrast'
    );
  });

  // ── syncedGallery: a single {focal, zoom} state for the 4 cells ──

  it('Ctrl+scroll on a cell syncs the zoom in ALL of them (a single {focal, zoom} state)', async () => {
    const wrapper = mountViewer({ layout: 'gallery', syncedGallery: true });

    // a gesture over the Detail cell: it starts from the zoom of the preset (310%) and takes a step
    turnWheel(cell(wrapper, 'detail').element, {
      deltaY: -100,
      ctrlKey: true,
      clientX: 100,
      clientY: 100,
    });
    await flushPromises();

    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius) + 10; // 320
    expect(zoomLevel(wrapper)).toBe(`${expectedZoom}%`);

    for (const v of DEFAULT_VARIANTS) {
      const focal = cellAtom(wrapper, v.id).props('focalPoint') as FocalPoint;
      expect(focal).toBeDefined();
      expect(focal.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
      expect(focal.y).toBeCloseTo(SUBJECT_FOCAL_POINT.y, 5);
      expect(focal.radius).toBeCloseTo(zoomToRadius(expectedZoom), 5);
      expect(cellAtom(wrapper, v.id).props('fit')).toBe('cover');
    }
  });

  it('a plain scroll on a cell does NOT sync nor block the page', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });
    const r = turnWheel(cell(wrapper, 'detail').element, {
      deltaY: -100,
      clientX: 100,
      clientY: 100,
    });
    await flushPromises();
    expect(r.defaultPrevented).toBe(false);
    // at rest: each cell stays on its preset
    expect(cellAtom(wrapper, 'original').props('focalPoint')).toBeUndefined();
  });

  it('a double click on a cell toggles the shared zoom in all of them', async () => {
    const wrapper = mountViewer({ layout: 'gallery', syncedGallery: true });
    doubleClick(cell(wrapper, 'original').element);
    await flushPromises();

    expect(zoomLevel(wrapper)).toBe('200%');
    for (const v of DEFAULT_VARIANTS) {
      const focal = cellAtom(wrapper, v.id).props('focalPoint') as FocalPoint;
      expect(focal.radius).toBeCloseTo(zoomToRadius(200), 5);
    }
  });

  it('a pan on a cell reflects the focal point in all of them (the same shared state)', async () => {
    const wrapper = mountViewer({ layout: 'gallery', syncedGallery: true });

    cellAtom(wrapper, 'context').vm.$emit('update:focalPoint', {
      x: 0.42,
      y: 0.61,
      radius: 0.3,
    });
    await flushPromises();

    // seed: the zoom derived from the preset of the cell where the pan started (context = 140%)
    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius + CONTEXT_PADDING);
    expect(zoomLevel(wrapper)).toBe(`${expectedZoom}%`);

    for (const v of DEFAULT_VARIANTS) {
      const focal = cellAtom(wrapper, v.id).props('focalPoint') as FocalPoint;
      expect(focal.x).toBeCloseTo(0.42, 5);
      expect(focal.y).toBeCloseTo(0.61, 5);
      expect(focal.radius).toBeCloseTo(zoomToRadius(expectedZoom), 5);
    }
  });

  it('Restore takes the cells back to the presets (end of the sync)', async () => {
    const wrapper = mountViewer({ layout: 'gallery', syncedGallery: true });
    doubleClick(cell(wrapper, 'original').element);
    await flushPromises();
    expect(zoomLevel(wrapper)).toBe('200%');

    await wrapper.find(`.${ROOT}__restore`).trigger('click');

    expect(zoomLevel(wrapper)).toBe('100%');
    expect(cellAtom(wrapper, 'original').props('focalPoint')).toBeUndefined();
    expect(cellAtom(wrapper, 'detail').props('focalPoint')).toMatchObject({
      radius: SUBJECT_FOCAL_POINT.radius,
    });
  });

  // ── default: each cell has its OWN camera (zoom/pan isolated) ──

  it('by default Ctrl+scroll on a cell changes only IT: the others stay on the presets', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });

    turnWheel(cell(wrapper, 'detail').element, {
      deltaY: -100,
      ctrlKey: true,
      clientX: 100,
      clientY: 100,
    });
    await flushPromises();

    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius) + 10; // 320
    const detail = cellAtom(wrapper, 'detail').props('focalPoint') as FocalPoint;
    expect(detail.radius).toBeCloseTo(zoomToRadius(expectedZoom), 5);

    expect(cellAtom(wrapper, 'original').props('focalPoint')).toBeUndefined();
    expect(cellAtom(wrapper, 'original').props('fit')).toBe('contain');
    expect(cellAtom(wrapper, 'context').props('focalPoint')).toMatchObject({
      padding: CONTEXT_PADDING,
    });
    // the main camera (the badge of the header) is not touched by a gesture on a cell
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('a double click on a cell toggles only its zoom', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });

    doubleClick(cell(wrapper, 'original').element);
    await flushPromises();

    const original = cellAtom(wrapper, 'original').props('focalPoint') as FocalPoint;
    expect(original.radius).toBeCloseTo(zoomToRadius(200), 5);
    expect(cellAtom(wrapper, 'original').props('fit')).toBe('cover');
    expect(cellAtom(wrapper, 'detail').props('focalPoint')).toMatchObject({
      radius: SUBJECT_FOCAL_POINT.radius,
    });

    doubleClick(cell(wrapper, 'original').element);
    await flushPromises();
    expect(cellAtom(wrapper, 'original').props('focalPoint')).toBeUndefined();
  });

  it('a pan on a cell moves only it', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });

    cellAtom(wrapper, 'context').vm.$emit('update:focalPoint', {
      x: 0.42,
      y: 0.61,
      radius: 0.3,
    });
    await flushPromises();

    const context = cellAtom(wrapper, 'context').props('focalPoint') as FocalPoint;
    expect(context.x).toBeCloseTo(0.42, 5);
    expect(context.y).toBeCloseTo(0.61, 5);
    // it starts from the zoom of the preset of the cell itself (context = 140%)
    expect(context.radius).toBeCloseTo(
      zoomToRadius(radiusToZoom(SUBJECT_FOCAL_POINT.radius + CONTEXT_PADDING)),
      5
    );

    const detail = cellAtom(wrapper, 'detail').props('focalPoint') as FocalPoint;
    expect(detail.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
    expect(detail.radius).toBeCloseTo(SUBJECT_FOCAL_POINT.radius, 5);
  });

  it('Restore gives ALL the cells back to the presets', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });
    doubleClick(cell(wrapper, 'original').element);
    turnWheel(cell(wrapper, 'detail').element, {
      deltaY: -100,
      ctrlKey: true,
      clientX: 100,
      clientY: 100,
    });
    await flushPromises();

    await wrapper.find(`.${ROOT}__restore`).trigger('click');

    expect(cellAtom(wrapper, 'original').props('focalPoint')).toBeUndefined();
    expect(cellAtom(wrapper, 'detail').props('focalPoint')).toMatchObject({
      radius: SUBJECT_FOCAL_POINT.radius,
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// The immersive layout — the chrome in an auto-hide overlay
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — the immersive layout', () => {
  /**
   * Regression (seen in the story of the immersive navigation): switching
   * variant in the immersive layout animates the crop "travelling" over the
   * same picture — the atom receives `smoothTransition` and the <img> gains
   * the transition of width/height/left/top. The transition only exists in
   * the crop branch of the style of the <img>; if the atom is not positioned,
   * there is no transition at all.
   */
  it('switching variant animates the crop: the main <img> gains the transition', async () => {
    const wrapper = await mountReady({ layout: 'immersive' });

    await wrapper.find(`.${ROOT}__arrow--next`).trigger('click');
    await flushPromises();

    const img = wrapper.find(`.${ROOT}__area img`).element as HTMLImageElement;
    expect(img.style.position).toBe('absolute');
    expect(img.style.transition).toContain(`${SMOOTH_TRANSITION_MS}ms`);
  });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function movePointer(el: Element, x = 100, y = 100) {
    el.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: y, bubbles: true }));
  }

  it('entering the immersive layout does NOT shrink the window: the root stays pinned at the last stable height', async () => {
    const wrapper = mountViewer();
    // out of the immersive layout, the observer of the root records the stable height of the window
    await measureRoot(wrapper, 900, 700);
    expect((wrapper.element as HTMLElement).style.height).toBe('');

    await wrapper.setProps({ layout: 'immersive' });
    expect((wrapper.element as HTMLElement).style.height).toBe('700px');

    await wrapper.setProps({ layout: 'focus' });
    expect((wrapper.element as HTMLElement).style.height).toBe('');
  });

  it('no fixed top bar: chip, level, Restore, filters and picker become the overlay; no thumbnails', () => {
    const wrapper = mountViewer({ layout: 'immersive' });

    expect(wrapper.classes()).toContain(`${ROOT}--immersive`);
    expect(wrapper.find(`.${ROOT}__strip--variants`).exists()).toBe(false);

    const header = wrapper.find(`.${ROOT}__header`);
    expect(header.classes()).toContain(`${ROOT}__overlay`);
    expect(header.find(`.${ROOT}__zoom-level`).exists()).toBe(true);
    expect(header.find(`.${ROOT}__restore`).exists()).toBe(true);
    expect(header.find(`.${ROOT}__layout-picker`).exists()).toBe(true);
    expect(header.text()).toContain(LABEL);
    expect(wrapper.find(`.${ROOT}__filters`).classes()).toContain(`${ROOT}__overlay`);
  });

  it('the overlay goes away after ~2s of inactivity and comes back with a movement of the pointer', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    const header = () => wrapper.find(`.${ROOT}__header`);

    expect(header().classes()).not.toContain(`${ROOT}__overlay--hidden`);

    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(header().classes()).toContain(`${ROOT}__overlay--hidden`);
    expect(wrapper.find(`.${ROOT}__filters`).classes()).toContain(`${ROOT}__overlay--hidden`);

    movePointer(wrapper.element);
    await nextTick();
    expect(header().classes()).not.toContain(`${ROOT}__overlay--hidden`);
  });

  it('the overlay stays visible while the pointer is over it', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    const header = wrapper.find(`.${ROOT}__header`);

    header.element.dispatchEvent(new MouseEvent('pointerenter'));
    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(header.classes()).not.toContain(`${ROOT}__overlay--hidden`);

    // on leaving the overlay, the clock starts again and the overlay goes away
    header.element.dispatchEvent(new MouseEvent('pointerleave'));
    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(header.classes()).toContain(`${ROOT}__overlay--hidden`);
  });

  it('Esc does NOT leave the immersive layout (it still only disarms the direct scroll)', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });

    await wrapper.find(`.${ROOT}__area`).trigger('click'); // arms the direct scroll
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();

    expect(wrapper.classes()).toContain(`${ROOT}--immersive`);
    expect(wrapper.emitted('update:layout')).toBeUndefined();

    // the direct scroll was disarmed: a wheel without Ctrl scrolls the page again
    const r = turnWheel(areaEl(wrapper), { deltaY: -100, clientX: 100, clientY: 100 });
    expect(r.defaultPrevented).toBe(false);
  });

  it('leaving the immersive layout is through the picker: the fixed chrome and the thumbnails come back', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await wrapper.find('[data-layout="focus"]').trigger('click');

    expect(lastEmitted(wrapper, 'update:layout')).toEqual(['focus']);
    expect(wrapper.classes()).not.toContain(`${ROOT}--immersive`);
    expect(wrapper.find(`.${ROOT}__header`).classes()).not.toContain(`${ROOT}__overlay`);
    expect(wrapper.find(`.${ROOT}__strip--variants`).exists()).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Navigation between variants in the immersive layout — side arrows, ←/→,
// swipe, label
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — navigation between variants (immersive)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const CONTEXT_ZOOM = radiusToZoom(SUBJECT_FOCAL_POINT.radius + CONTEXT_PADDING); // 140
  const DETAIL_ZOOM = radiusToZoom(SUBJECT_FOCAL_POINT.radius); // 310

  function arrow(wrapper: Wrapper, which: 'previous' | 'next') {
    return wrapper.find(`.${ROOT}__arrow--${which}`);
  }

  function pressKey(key: string) {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  }

  function swipe(el: Element, from: [number, number], to: [number, number]) {
    el.dispatchEvent(
      new MouseEvent('pointerdown', { clientX: from[0], clientY: from[1], bubbles: true })
    );
    el.dispatchEvent(
      new MouseEvent('pointerup', { clientX: to[0], clientY: to[1], bubbles: true })
    );
  }

  it('out of the immersive layout there are no arrows and ←/→ do not navigate', async () => {
    const wrapper = mountViewer();
    expect(arrow(wrapper, 'next').exists()).toBe(false);
    expect(arrow(wrapper, 'previous').exists()).toBe(false);

    pressKey('ArrowRight');
    await nextTick();
    expect(wrapper.emitted('variant')).toBeUndefined();
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('in the immersive layout the side arrows show up with aria-labels', () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    expect(arrow(wrapper, 'previous').attributes('aria-label')).toBe(
      IMAGE_VIEWER_LABELS.previousVariant
    );
    expect(arrow(wrapper, 'next').attributes('aria-label')).toBe(IMAGE_VIEWER_LABELS.nextVariant);
  });

  it('in full screen (the same chrome) the arrows show up too', async () => {
    let fullscreenEl: Element | null = null;
    Object.defineProperty(document, 'fullscreenElement', {
      configurable: true,
      get: () => fullscreenEl,
    });

    const wrapper = mountViewer();
    expect(arrow(wrapper, 'next').exists()).toBe(false);

    fullscreenEl = wrapper.element;
    document.dispatchEvent(new Event('fullscreenchange'));
    await nextTick();
    expect(arrow(wrapper, 'next').exists()).toBe(true);

    fullscreenEl = null;
    document.dispatchEvent(new Event('fullscreenchange'));
    await nextTick();
    expect(arrow(wrapper, 'next').exists()).toBe(false);
  });

  it('clicking the next arrow cycles endlessly through the 4 variants', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });

    await arrow(wrapper, 'next').trigger('click'); // context
    expect(zoomLevel(wrapper)).toBe(`${CONTEXT_ZOOM}%`);
    expect(lastEmitted(wrapper, 'variant')).toEqual(['context']);

    await arrow(wrapper, 'next').trigger('click'); // detail
    expect(zoomLevel(wrapper)).toBe(`${DETAIL_ZOOM}%`);

    await arrow(wrapper, 'next').trigger('click'); // contrast
    expect(filterOf(areaEl(wrapper))).toContain('contrast');

    await arrow(wrapper, 'next').trigger('click'); // original — it went around
    expect(zoomLevel(wrapper)).toBe('100%');
    expect(filterOf(areaEl(wrapper))).toBe('');
    expect(lastEmitted(wrapper, 'variant')).toEqual(['original']);
  });

  it('the previous arrow cycles backwards (Original → Contrast)', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await arrow(wrapper, 'previous').trigger('click');
    expect(lastEmitted(wrapper, 'variant')).toEqual(['contrast']);
    expect(zoomLevel(wrapper)).toBe(`${DETAIL_ZOOM}%`);
    expect(filterOf(areaEl(wrapper))).toContain('contrast');
  });

  it('←/→ navigate even with the chrome hidden by the auto-hide', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(wrapper.find(`.${ROOT}__header`).classes()).toContain(`${ROOT}__overlay--hidden`);

    pressKey('ArrowRight');
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['context']);

    pressKey('ArrowLeft');
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['original']);
  });

  it('the ephemeral label "Name · n/4" shows up on a change and goes away with the auto-hide', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    expect(wrapper.find(`.${ROOT}__ephemeral-label`).exists()).toBe(false);

    await arrow(wrapper, 'next').trigger('click');
    expect(wrapper.find(`.${ROOT}__ephemeral-label`).text()).toBe(
      `${IMAGE_VIEWER_LABELS.variants.context} · 2/4`
    );

    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(wrapper.find(`.${ROOT}__ephemeral-label`).exists()).toBe(false);
  });

  it('the arrows are part of the auto-hide overlay (they go away and come back with the pointer)', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    expect(arrow(wrapper, 'next').classes()).not.toContain(`${ROOT}__overlay--hidden`);

    await vi.advanceTimersByTimeAsync(OVERLAY_AUTO_HIDE_MS + 100);
    expect(arrow(wrapper, 'next').classes()).toContain(`${ROOT}__overlay--hidden`);
    expect(arrow(wrapper, 'previous').classes()).toContain(`${ROOT}__overlay--hidden`);

    wrapper.element.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 50, clientY: 50, bubbles: true })
    );
    await nextTick();
    expect(arrow(wrapper, 'next').classes()).not.toContain(`${ROOT}__overlay--hidden`);
  });

  it('a horizontal swipe at 100% zoom navigates (left = next, right = previous)', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });

    swipe(areaEl(wrapper), [300, 200], [180, 210]); // dx = -120 → next
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['context']);

    doubleClick(areaEl(wrapper)); // back to 100% (the variant is still context)
    await nextTick();
    expect(zoomLevel(wrapper)).toBe('100%');

    swipe(areaEl(wrapper), [200, 200], [340, 195]); // dx = +140 → previous
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['original']);
  });

  it('a short swipe or one more vertical than horizontal does not navigate', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });

    swipe(areaEl(wrapper), [300, 200], [300 - (SWIPE_MIN_PX - 5), 200]);
    await nextTick();
    expect(wrapper.emitted('variant')).toBeUndefined();

    swipe(areaEl(wrapper), [300, 200], [200, 90]); // dx=-100, dy=-110 → the vertical wins
    await nextTick();
    expect(wrapper.emitted('variant')).toBeUndefined();
  });

  it('with zoom > 100% the drag is a pan (it does not navigate); arrows/keyboard keep navigating', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await arrow(wrapper, 'next').trigger('click'); // context (140%)
    const emitted = emittedCount(wrapper, 'variant');

    swipe(areaEl(wrapper), [300, 200], [100, 200]);
    await nextTick();
    expect(emittedCount(wrapper, 'variant')).toBe(emitted); // it did not navigate
    expect(mainAtom(wrapper).props('pannable')).toBe(true); // the drag is a pan

    pressKey('ArrowRight');
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['detail']);
  });

  it('the change starts from the CURRENT framing: smoothTransition on the atom and the state jumps to the preset', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    expect(mainAtom(wrapper).props('smoothTransition')).toBe(true);

    // the framing in force ≠ the preset: a manual zoom + a pan
    turnWheel(areaEl(wrapper), { deltaY: -100, ctrlKey: true }); // 110%
    await nextTick();
    mainAtom(wrapper).vm.$emit('update:focalPoint', { x: 0.15, y: 0.85, radius: 0.9 });
    await nextTick();

    pressKey('ArrowRight'); // → context
    await nextTick();

    // the state goes STRAIGHT to the target preset; the journey is the CSS transition of the atom
    const focal = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    expect(focal.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
    expect(focal.y).toBeCloseTo(SUBJECT_FOCAL_POINT.y, 5);
    expect(focal.radius).toBeCloseTo(zoomToRadius(CONTEXT_ZOOM), 5);
    expect(zoomLevel(wrapper)).toBe(`${CONTEXT_ZOOM}%`);
  });

  it('out of the immersive layout the main atom gains no transition', () => {
    const wrapper = mountViewer();
    expect(mainAtom(wrapper).props('smoothTransition')).toBe(false);
  });

  it('changing by an arrow syncs the selection of the variant (the thumbnail is selected on coming back)', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await arrow(wrapper, 'next').trigger('click'); // context

    await wrapper.find('[data-layout="focus"]').trigger('click');
    expect(wrapper.find('[data-id="context"]').classes()).toContain(`${STRIP_ITEM}--selected`);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Compact mode — responsiveness derived from the MEASURED width (never the
// viewport)
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — compact mode (measured width)', () => {
  it('a measured width below the threshold enters the compact mode; above it, leaves', async () => {
    const wrapper = mountViewer();

    await measureRoot(wrapper, COMPACT_WIDTH - 80);
    await nextTick();
    expect(wrapper.classes()).toContain(`${ROOT}--compact`);

    await measureRoot(wrapper, COMPACT_WIDTH + 200);
    await nextTick();
    expect(wrapper.classes()).not.toContain(`${ROOT}--compact`);
  });

  it('Restore/Full screen are icon only, with an accessible label (the graphic design)', async () => {
    const wrapper = mountViewer();
    await measureRoot(wrapper, 360);
    await nextTick();

    const restore = wrapper.find(`.${ROOT}__restore`);
    const fullscreen = wrapper.find(`.${ROOT}__fullscreen`);
    expect(restore.attributes('aria-label')).toBeTruthy();
    expect(fullscreen.attributes('aria-label')).toBe(IMAGE_VIEWER_LABELS.fullscreen);
    expect(restore.text()).not.toContain(IMAGE_VIEWER_LABELS.restore);
    expect(fullscreen.text()).not.toContain(IMAGE_VIEWER_LABELS.fullscreen);
  });

  it('the width does not change the buttons of the header: they stay icons in both modes', async () => {
    const wrapper = mountViewer();
    await measureRoot(wrapper, COMPACT_WIDTH + 200);
    await nextTick();
    expect(wrapper.find(`.${ROOT}__restore`).text()).toBe('↺');
    expect(wrapper.find(`.${ROOT}__fullscreen`).text()).toBe('⛶');
    expect(wrapper.find(`.${ROOT}__restore`).attributes('aria-label')).toBe(
      IMAGE_VIEWER_LABELS.restore
    );
  });

  it('the measurement of the main area keeps working with the shared observer', async () => {
    const wrapper = await mountReady();
    await measureRoot(wrapper, 360);
    await nextTick();
    expect(wrapper.classes()).toContain(`${ROOT}--compact`);
    expect(zoomLevel(wrapper)).toBe('100%'); // nothing broke in the flow of the zoom
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Variants as data — whoever uses the component declares them (prop `variants`)
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — variants as data', () => {
  const VARIANTS_STRIP = `.${ROOT}__strip--variants`;
  const GALLERY_COLUMNS = '--storytype-image-variants-viewer-gallery-columns';
  const GALLERY_ROWS = '--storytype-image-variants-viewer-gallery-rows';

  function variantTabs(wrapper: Wrapper) {
    return wrapper.findAll(`${VARIANTS_STRIP} [role="tab"]`);
  }

  function variantLabels(wrapper: Wrapper) {
    return wrapper.findAll(`${VARIANTS_STRIP} .${STRIP_ITEM}-label`).map(label => label.text());
  }

  function galleryStyle(wrapper: Wrapper) {
    return (wrapper.find(`.${ROOT}__gallery`).element as HTMLElement).style;
  }

  function arrow(wrapper: Wrapper, which: 'previous' | 'next') {
    return wrapper.find(`.${ROOT}__arrow--${which}`);
  }

  function ephemeralLabel(wrapper: Wrapper) {
    return wrapper.find(`.${ROOT}__ephemeral-label`).text();
  }

  it('DEFAULT_VARIANTS are the four presets: original (whole), context (focus + breathing room), detail (focus), contrast (focus + filter)', () => {
    expect(DEFAULT_VARIANTS).toEqual([
      { id: 'original', framing: 'whole' },
      { id: 'context', framing: 'focus', padding: CONTEXT_PADDING },
      { id: 'detail', framing: 'focus' },
      { id: 'contrast', framing: 'focus', filter: 'contrast' },
    ]);
  });

  it('two custom variants: two thumbnails in the variants strip, each with its own label', () => {
    const wrapper = mountViewer({ variants: TWO_VARIANTS_MOCK });

    expect(variantTabs(wrapper).map(tab => tab.attributes('data-id'))).toEqual([
      'whole',
      'subject',
    ]);
    expect(variantLabels(wrapper)).toEqual(['Whole picture', 'Subject']);
    expect(wrapper.findAll('img')).toHaveLength(3); // the main one + 2 thumbnails
  });

  it('selecting a custom variant applies the zoom derived from its radius + padding and emits its id', async () => {
    const wrapper = await mountReady({ variants: TWO_VARIANTS_MOCK });
    await wrapper.find('[data-id="subject"]').trigger('click');

    const subject = TWO_VARIANTS_MOCK[indexOfVariant('subject', TWO_VARIANTS_MOCK)];
    const expectedZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius + (subject?.padding ?? 0)); // 190
    expect(expectedZoom).toBe(190);
    expect(zoomLevel(wrapper)).toBe(`${expectedZoom}%`);

    const focal = mainAtom(wrapper).props('focalPoint') as FocalPoint;
    expect(focal.x).toBeCloseTo(SUBJECT_FOCAL_POINT.x, 5);
    expect(focal.y).toBeCloseTo(SUBJECT_FOCAL_POINT.y, 5);
    expect(focal.radius).toBeCloseTo(zoomToRadius(expectedZoom), 5);

    expect(wrapper.find('[data-id="subject"]').classes()).toContain(`${STRIP_ITEM}--selected`);
    expect(lastEmitted(wrapper, 'variant')).toEqual(['subject']);
    expect(lastEmitted(wrapper, 'update:variant')).toEqual(['subject']);
  });

  it('two custom variants: the gallery renders two cells', () => {
    const wrapper = mountViewer({ variants: TWO_VARIANTS_MOCK, layout: 'gallery' });

    expect(wrapper.findAll('[data-cell]').map(c => c.attributes('data-cell'))).toEqual([
      'whole',
      'subject',
    ]);
    expect(wrapper.text()).toContain('Whole picture');
    expect(wrapper.text()).toContain('Subject');
  });

  it('six custom variants: six thumbnails and six gallery cells', async () => {
    const wrapper = mountViewer({ variants: SIX_VARIANTS_MOCK });
    expect(variantTabs(wrapper)).toHaveLength(6);
    expect(variantLabels(wrapper)).toEqual(SIX_VARIANTS_MOCK.map(v => v.label));

    await wrapper.setProps({ layout: 'gallery' });
    expect(wrapper.findAll('[data-cell]').map(c => c.attributes('data-cell'))).toEqual(
      SIX_VARIANTS_MOCK.map(v => v.id)
    );
  });

  it('the gallery grid follows the number of variants: 3 × 2 with six, 2 × 2 with the four defaults', () => {
    const six = mountViewer({ variants: SIX_VARIANTS_MOCK, layout: 'gallery' });
    expect(galleryStyle(six).getPropertyValue(GALLERY_COLUMNS)).toBe('3');
    expect(galleryStyle(six).getPropertyValue(GALLERY_ROWS)).toBe('2');

    const four = mountViewer({ layout: 'gallery' });
    expect(galleryStyle(four).getPropertyValue(GALLERY_COLUMNS)).toBe('2');
    expect(galleryStyle(four).getPropertyValue(GALLERY_ROWS)).toBe('2');
  });

  it('a variant with the grayscale filter applies it on its thumbnail and, once selected, on the main area', async () => {
    const wrapper = mountViewer({ variants: SIX_VARIANTS_MOCK });

    const thumbnail = wrapper.find(`[data-id="tight-grayscale"] .${ROOT}__thumbnail-image`);
    expect(filterOf(thumbnail.element)).toContain('grayscale');
    // a variant with no filter leaves its thumbnail untreated
    const plain = wrapper.find(`[data-id="tight"] .${ROOT}__thumbnail-image`);
    expect(filterOf(plain.element)).toBe('');
    expect(filterOf(areaEl(wrapper))).toBe('');

    await wrapper.find('[data-id="tight-grayscale"]').trigger('click');
    expect(filterOf(areaEl(wrapper))).toContain('grayscale');
    expect(lastEmitted(wrapper, 'update:filter')).toEqual(['grayscale']);
  });

  it('a variant with the sharpen filter points at the SVG filter through url(#…)', async () => {
    const wrapper = mountViewer({ variants: SIX_VARIANTS_MOCK });
    const urlOfFilter = /url\(["']?#([^"')]+)["']?\)/;

    const thumbnail = wrapper.find(`[data-id="whole-sharpen"] .${ROOT}__thumbnail-image`);
    const id = urlOfFilter.exec(filterOf(thumbnail.element))?.[1];
    expect(id).toBeTruthy();
    expect(wrapper.find(`svg filter[id="${id}"] feConvolveMatrix`).exists()).toBe(true);

    await wrapper.find('[data-id="whole-sharpen"]').trigger('click');
    expect(urlOfFilter.exec(filterOf(areaEl(wrapper)))?.[1]).toBe(id);
    // the framing of this variant is the whole image: the filter does not depend on a crop
    expect(zoomLevel(wrapper)).toBe('100%');
  });

  it('with ONE variant there is nothing to choose: the variants strip is not rendered', () => {
    const wrapper = mountViewer({ variants: [{ id: 'only', framing: 'whole' }] });

    expect(wrapper.find(VARIANTS_STRIP).exists()).toBe(false);
    expect(wrapper.find(`.${ROOT}__area`).exists()).toBe(true);
    expect(wrapper.findAll('img')).toHaveLength(1); // only the main one
  });

  it('with ONE variant and a single image the immersive layout renders no side arrows', async () => {
    const wrapper = mountViewer({
      variants: [{ id: 'only', framing: 'whole' }],
      layout: 'immersive',
    });

    expect(arrow(wrapper, 'previous').exists()).toBe(false);
    expect(arrow(wrapper, 'next').exists()).toBe(false);

    // and the keyboard has nothing to walk through either
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('variant')).toBeUndefined();
  });

  it('an unknown variant id falls back to the first variant', () => {
    const wrapper = mountViewer({ variant: 'no-such-variant' });

    const tabs = variantTabs(wrapper);
    expect(tabs[0]?.classes()).toContain(`${STRIP_ITEM}--selected`);
    expect(tabs[0]?.attributes('aria-selected')).toBe('true');
    expect(wrapper.findAll(`${VARIANTS_STRIP} .${STRIP_ITEM}--selected`)).toHaveLength(1);

    const custom = mountViewer({ variants: TWO_VARIANTS_MOCK, variant: 'detail' });
    expect(custom.find('[data-id="whole"]').classes()).toContain(`${STRIP_ITEM}--selected`);
    expect(custom.find('[data-id="subject"]').classes()).not.toContain(`${STRIP_ITEM}--selected`);
  });

  it('a known variant id is the selected one from the start', () => {
    const wrapper = mountViewer({ variants: TWO_VARIANTS_MOCK, variant: 'subject' });
    expect(wrapper.find('[data-id="subject"]').classes()).toContain(`${STRIP_ITEM}--selected`);
  });

  it('the label of a variant: its own label, then labels.variants[id], then the id itself', () => {
    const wrapper = mountViewer({
      variants: [
        { id: 'own', label: 'Its own label', framing: 'whole' },
        { id: 'context', framing: 'focus', padding: CONTEXT_PADDING },
        { id: 'from-labels', framing: 'focus' },
        { id: 'bare-id', framing: 'focus' },
      ] satisfies ImageVariant[],
      labels: { variants: { 'from-labels': 'From the labels', own: 'Never shown' } },
    });

    expect(variantLabels(wrapper)).toEqual([
      'Its own label',
      IMAGE_VIEWER_LABELS.variants.context,
      'From the labels',
      'bare-id',
    ]);
  });

  it('the arrows of the immersive layout cycle through N custom variants, with the label "<label> · i/N"', async () => {
    const wrapper = mountViewer({ variants: TWO_VARIANTS_MOCK, layout: 'immersive' });

    await arrow(wrapper, 'next').trigger('click');
    expect(lastEmitted(wrapper, 'variant')).toEqual(['subject']);
    expect(ephemeralLabel(wrapper)).toBe('Subject · 2/2');
    expect(zoomLevel(wrapper)).toBe('190%');

    await arrow(wrapper, 'next').trigger('click'); // it went around
    expect(lastEmitted(wrapper, 'variant')).toEqual(['whole']);
    expect(ephemeralLabel(wrapper)).toBe('Whole picture · 1/2');
    expect(zoomLevel(wrapper)).toBe('100%');

    await arrow(wrapper, 'previous').trigger('click'); // backwards, around again
    expect(lastEmitted(wrapper, 'variant')).toEqual(['subject']);
    expect(ephemeralLabel(wrapper)).toBe('Subject · 2/2');
  });

  it('the keyboard of the immersive layout cycles through N custom variants too', async () => {
    const wrapper = mountViewer({ variants: SIX_VARIANTS_MOCK, layout: 'immersive' });
    const press = (key: string) =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

    press('ArrowLeft'); // from the first one backwards → the last one
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['whole-sharpen']);
    expect(ephemeralLabel(wrapper)).toBe('Whole, sharpened · 6/6');

    press('ArrowRight'); // → the first one again
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['whole']);
    expect(ephemeralLabel(wrapper)).toBe('Whole picture · 1/6');

    press('ArrowRight');
    await nextTick();
    expect(lastEmitted(wrapper, 'variant')).toEqual(['wide']);
    expect(ephemeralLabel(wrapper)).toBe('Wide · 2/6');
  });

  it('an empty variants array behaves as the default four', async () => {
    const wrapper = mountViewer({ variants: [] });

    expect(variantTabs(wrapper).map(tab => tab.attributes('data-id'))).toEqual(
      DEFAULT_VARIANTS.map(v => v.id)
    );
    expect(variantLabels(wrapper)).toEqual(
      DEFAULT_VARIANTS.map(v => IMAGE_VIEWER_LABELS.variants[v.id])
    );

    await wrapper.setProps({ layout: 'gallery' });
    expect(wrapper.findAll('[data-cell]')).toHaveLength(4);
  });

  it('variants: false turns them off: the whole picture, no strip of variants, no gallery', async () => {
    const wrapper = mountViewer({ variants: false });

    expect(wrapper.find(VARIANTS_STRIP).exists()).toBe(false);
    expect(wrapper.find('[data-layout="gallery"]').exists()).toBe(false);
    expect(wrapper.findAll('[data-layout]').map(b => b.attributes('data-layout'))).toEqual(
      LAYOUT_OPTIONS.filter(l => l !== 'gallery')
    );

    // asked for the gallery, it opens on the focus: one picture has nothing to compare
    await wrapper.setProps({ layout: 'gallery' });
    expect(wrapper.findAll('[data-cell]')).toHaveLength(0);
    expect(wrapper.find('[data-layout="focus"]').attributes('aria-pressed')).toBe('true');
  });

  it('a single declared variant also leaves the gallery out of the picker', () => {
    const wrapper = mountViewer({ variants: [{ id: 'whole', framing: 'whole' }] });
    expect(wrapper.find('[data-layout="gallery"]').exists()).toBe(false);
  });

  it('the gallery comes back when the variants are turned on again', async () => {
    const wrapper = mountViewer({ variants: false });
    await wrapper.setProps({ variants: undefined });
    expect(wrapper.find('[data-layout="gallery"]').exists()).toBe(true);
    expect(variantTabs(wrapper)).toHaveLength(DEFAULT_VARIANTS.length);
  });
});
