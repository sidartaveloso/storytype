import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor } from 'storybook/test';
import { responsiveOf } from '../../../../.storybook/responsive';
import { SUBJECT_FOCAL_POINT } from '../../atoms/focal-image/FocalImage.mock';
import { SMOOTH_TRANSITION_MS } from '../../atoms/focal-image/FocalImage.types';
import {
  generateMockData,
  PHOTO_LABELS_MOCK,
  PORTRAIT_COLLECTION_MOCK,
  SAMPLE_SRC,
  SCENE_COLLECTION_MOCK,
  SIX_VARIANTS_MOCK,
  TWO_VARIANTS_MOCK,
} from './ImageVariantsViewer.mock';
import {
  COMPACT_WIDTH,
  CONTEXT_PADDING,
  DEFAULT_VARIANTS,
  IMAGE_FILTERS,
  IMAGE_VIEWER_LABELS,
  IMAGE_VIEWER_LABELS_PT_BR,
  LAYOUT_OPTIONS,
  OVERLAY_AUTO_HIDE_MS,
  radiusToZoom,
} from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

const ROOT = 'storytype-image-variants-viewer';

/** Zoom of the variant framed tight on the focal point of the sample picture (310%). */
const DETAIL_ZOOM = radiusToZoom(SUBJECT_FOCAL_POINT.radius);

/** Zoom of the variant framed on the focal point with breathing room (140%). */
const CONTEXT_ZOOM = radiusToZoom(SUBJECT_FOCAL_POINT.radius + CONTEXT_PADDING);

// ─────────────────────────────────────────────────────────────────────────────
// Play helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Finds an element that has to be there; the story fails when it is not. */
function must<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`No element "${selector}"`);
  return found;
}

function elements(canvasElement: HTMLElement) {
  const area = must(canvasElement, `.${ROOT}__area`);
  return {
    area,
    img: must<HTMLImageElement>(area, 'img'),
    level: must(canvasElement, `.${ROOT}__zoom-level`),
  };
}

async function waitUntilLoaded(canvasElement: HTMLElement) {
  await waitFor(
    () => {
      const img = canvasElement.querySelector<HTMLImageElement>(`.${ROOT}__area img`);
      expect(img).not.toBeNull();
      expect(Boolean(img?.complete && img.naturalWidth > 0)).toBe(true);
      // the area was measured: the main atom already received dimensions in px
      expect(canvasElement.querySelector('.storytype-focal-image__skeleton')).toBeNull();
    },
    { timeout: 10000 }
  );
}

function syntheticWheel(
  el: HTMLElement,
  opts: { deltaY: number; ctrlKey?: boolean; clientX?: number; clientY?: number }
) {
  el.dispatchEvent(
    new WheelEvent('wheel', {
      deltaY: opts.deltaY,
      ctrlKey: opts.ctrlKey ?? false,
      clientX: opts.clientX ?? 0,
      clientY: opts.clientY ?? 0,
      bubbles: true,
      cancelable: true,
    })
  );
}

/** Ctrl + wheel up over the centre of an element: one zoom step. */
function zoomInOver(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  syntheticWheel(el, {
    deltaY: -100,
    ctrlKey: true,
    clientX: rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2,
  });
}

/** Flicker watcher: reports a skeleton/error/hidden image during the interactions */
function createFlickerWatcher(canvasElement: HTMLElement, img: HTMLImageElement) {
  let flickers = 0;
  const watcher = new MutationObserver(() => {
    if (canvasElement.querySelector('.storytype-focal-image__skeleton')) flickers++;
    if (canvasElement.querySelector('.storytype-focal-image__error')) flickers++;
    if (getComputedStyle(img).visibility === 'hidden') flickers++;
  });
  watcher.observe(canvasElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  });
  return { watcher, count: () => flickers };
}

/** The tabs of the strip of variants, in order. */
function variantTabs(canvasElement: HTMLElement): HTMLElement[] {
  return Array.from(
    canvasElement.querySelectorAll<HTMLElement>(`.${ROOT}__strip--variants [role="tab"]`)
  );
}

/** The labels under the thumbnails of the strip of variants, in order. */
function variantTabLabels(canvasElement: HTMLElement): (string | undefined)[] {
  return Array.from(
    canvasElement.querySelectorAll(
      `.${ROOT}__strip--variants .storytype-thumbnail-strip__item-label`
    )
  ).map(el => el.textContent?.trim());
}

/** The tabs of the strip of images, in order. */
function imageTabs(canvasElement: HTMLElement): HTMLElement[] {
  return Array.from(
    must(canvasElement, `.${ROOT}__strip--images`).querySelectorAll<HTMLElement>('[role="tab"]')
  );
}

/** Clicks the n-th element of a list that has to have it. */
function clickAt(list: readonly HTMLElement[], index: number) {
  const target = list[index];
  if (!target) throw new Error(`No element at position ${index}`);
  target.click();
}

// ─────────────────────────────────────────────────────────────────────────────
// Meta
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ImageVariantsViewer — an image viewer for visual validation.
 *
 * Objective: to look closely at 1..N pictures of one item. Of the selected
 * picture it shows the variants — presets of framing and filter over the SAME
 * `src`, declared as data by whoever uses the component — with a zoom derived
 * from the focal point, four layouts, non-destructive filters and, opt-in, the
 * edit actions. The original image is never processed again.
 */
const meta: Meta<typeof ImageVariantsViewer> = {
  title: '03 - Organisms/ImageVariantsViewer',
  component: ImageVariantsViewer,
  tags: ['autodocs'],
  /*
    Every story fits the screen and has the SAME height in any layout: the
    stage has the height of the viewport (minus the breathing room of the
    canvas) and the component receives `height: '100%'`. Without this the
    window would take the proportion of the image — a 16:9 at 1200px wide gives
    ~700px of picture alone — and the gallery and the immersive layout would
    have heights different from the focus layout.
  */
  decorators: [
    () => ({
      template:
        '<div style="height: calc(100vh - 2rem); min-height: 480px; display: flex; flex-direction: column;"><story /></div>',
    }),
  ],
  args: { ...generateMockData().props, height: '100%' },
  parameters: {
    docs: {
      description: {
        component:
          'An organism for visual validation: it receives **1..N** `images` (each one with ' +
          'the `focalPoint` of its own subject) and shows, of the selected image, its ' +
          '**variants** — presets of framing and filter over the SAME src, rendered by the ' +
          '`FocalImage` atom. Never a second image, never a canvas or a re-encode: the ' +
          'original image is preserved.\n\n' +
          '## Variants are data\n\n' +
          'The `variants` prop is a list declared by whoever uses the component: each item ' +
          'has an `id`, a `framing` (`whole`: the entire image; `focus`: framed on the ' +
          "image's `focalPoint`), an optional `padding` around the focus and an optional " +
          '`filter`. Two, four or six variants are the same component; with a single one ' +
          'the strip of variants is not rendered. Absent, the viewer uses ' +
          '`DEFAULT_VARIANTS`: the whole image, the focus with breathing room, the focus ' +
          'tight, and the focus tight under high contrast. `v-model:variant` carries the id.\n\n' +
          '## One image or a collection\n\n' +
          'The strip of **images** (the `ThumbnailStrip` molecule, the same one of the strip ' +
          'of variants) only shows with more than one image. Changing the image PRESERVES ' +
          'the CAMERA of each picture (variant, zoom and pan): moving one does not leak into ' +
          'the other, and coming back returns what it had. A new picture opens on the first ' +
          'variant at 100% — or, with `inheritVariant`, on the current variant with the ' +
          'preset computed on its own focal point. The filter is a treatment of the screen ' +
          'and holds for all of them. With several images, `←/→` and the swipe walk between ' +
          'IMAGES and `↑/↓` between variants; with a single one, `←/→` stay on the variants.\n\n' +
          '## Zoom is a derivation of the focal point\n\n' +
          'The organism owns the state `{ focalPoint, zoom }` and derives the focal point of ' +
          'the atom: level N% ⇔ `radius = 0.5/(N/100)` (100% = the whole image through ' +
          '`fit: contain`; 500% = a window of 1/5). There is no transform/scale running ' +
          'beside it.\n\n' +
          '- `Ctrl`/`⌘` + wheel: zoom in steps of 10%, limits 100–500%, centred on the ' +
          'cursor; a plain wheel scrolls the page\n' +
          '- After a click on the image (or in full screen) the wheel drives the zoom ' +
          'directly; `Esc`/a click outside gives the wheel back to the page\n' +
          '- Zoom > 100% turns on the `pannable` of the atom (dragging reframes through ' +
          '`v-model:focal-point`)\n' +
          '- A double click toggles 100% ↔ 200%; "Restore" recentres on the focal point\n\n' +
          '## Non-destructive filters\n\n' +
          'Grayscale/Contrast/Sharpen are a CSS `filter` on the wrapper of the atom (Sharpen ' +
          'through an SVG `feConvolveMatrix` + `filter: url(#...)`) — no pixel is processed ' +
          'again.\n\n' +
          '## Layouts (`v-model:layout`)\n\n' +
          'Four layouts chosen through the picker of the header (as in a video call): ' +
          '**focus** (default, thumbnails below), **focus-side** (thumbnails in a column on ' +
          'the right), **gallery** (every variant, large, in a grid, with no main image; ' +
          'each cell with its own zoom/pan, or a single `{focal, zoom}` with ' +
          '`syncedGallery`) and **immersive** (the image at 100%, the chrome as an overlay ' +
          'that hides after ~2s, like a video player; full screen reuses the same chrome). ' +
          'Keeping the preference is up to whoever uses the component, through ' +
          '`v-model:layout`. `Esc` does NOT leave the immersive layout — it only disarms the ' +
          'direct wheel and the full screen.\n\n' +
          '## Colours\n\n' +
          'Every colour reads a `--storytype-image-viewer-*` custom property with a ' +
          'fallback, so a theme is set on any ancestor.',
      },
    },
  },
  argTypes: {
    images: {
      control: 'object',
      description:
        'The images of the item (1..N). Each one carries its `src`, the optional ' +
        '`thumbnail` for the strip and the `focalPoint` of ITS subject. With a single one, ' +
        'the strip of images is not rendered.',
      table: { type: { summary: 'ViewerImage[]' } },
    },
    index: {
      control: 'number',
      description: 'The selected image — the pair of `v-model:index`',
      table: { type: { summary: 'number' }, defaultValue: { summary: '0' } },
    },
    variants: {
      control: 'object',
      description:
        'The variants of the image, in display order: presets of framing and filter over ' +
        'the same `src`. With a single one, the strip of variants is not rendered.',
      table: {
        type: { summary: 'readonly ImageVariant[]' },
        defaultValue: { summary: 'DEFAULT_VARIANTS' },
      },
    },
    variant: {
      control: 'text',
      description:
        'The initial variant, by its id — the pair of `v-model:variant`. An id that is not ' +
        'in `variants` falls back to the first variant.',
      table: { type: { summary: 'string' }, defaultValue: { summary: 'the first variant' } },
    },
    filter: {
      control: 'select',
      options: [...IMAGE_FILTERS],
      description: 'The initial filter — the pair of `v-model:filter`',
      table: { type: { summary: 'ImageFilter' }, defaultValue: { summary: '"original"' } },
    },
    tags: {
      control: 'object',
      description: 'Neutral chips in the header (for instance "Taken with a phone")',
      table: { type: { summary: 'string[]' } },
    },
    height: {
      control: 'text',
      description:
        'Height of the component (a CSS length). Without it the window takes the ' +
        'proportion of the image and the component flows; with it, it fits where it was ' +
        'told to, the same in every layout.',
      table: { type: { summary: 'string' }, defaultValue: { summary: 'undefined' } },
    },
    inheritVariant: {
      control: 'boolean',
      description:
        'A picture not visited yet opens on the current variant (the preset on ITS focal ' +
        'point) instead of the first variant at 100%. Each picture still remembers its own ' +
        'camera.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    syncedGallery: {
      control: 'boolean',
      description:
        'In the gallery, the cells share a single {focal, zoom} instead of each one having ' +
        'its own zoom/pan.',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    label: {
      control: 'text',
      description: 'Identification chip of the record (for instance "Lot 42")',
      table: { type: { summary: 'string' } },
    },
    title: {
      control: 'text',
      description: 'Title of the header',
      table: { type: { summary: 'string' }, defaultValue: { summary: 'undefined' } },
    },
    layout: {
      control: 'select',
      options: [...LAYOUT_OPTIONS],
      description:
        'The initial layout — the pair of `v-model:layout`; the picker of the header ' +
        'changes it at runtime',
      table: { type: { summary: 'ViewerLayout' }, defaultValue: { summary: '"focus"' } },
    },
  },
} satisfies Meta<typeof ImageVariantsViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─────────────────────────────────────────────────────────────────────────────
// Main story — the sample picture + the focal point of its subject
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The sample picture with the focal point derived from the box of its
 * subject (`SUBJECT_FOCAL_POINT`). The play runs the whole cycle: Ctrl+wheel
 * (zoom), a plain wheel (ignored), a double click, dragging while zoomed and
 * Restore — with the flicker watcher on the whole time.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, img, level } = elements(canvasElement);
    const rect = area.getBoundingClientRect();
    const centre = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

    const { watcher, count } = createFlickerWatcher(canvasElement, img);

    // 1. Ctrl+wheel up: zoom in a step of 10%, centred on the cursor
    syntheticWheel(area, { deltaY: -100, ctrlKey: true, clientX: centre.x, clientY: centre.y });
    await waitFor(() => expect(level.textContent).toBe('110%'), { timeout: 2000 });

    // 2. A plain wheel (no Ctrl, no click before): does NOT zoom
    syntheticWheel(area, { deltaY: -100, clientX: centre.x, clientY: centre.y });
    expect(level.textContent).toBe('110%');

    // 3. Double click: toggles to 100% and back to 200%
    area.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await waitFor(() => expect(level.textContent).toBe('100%'), { timeout: 2000 });
    area.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await waitFor(() => expect(level.textContent).toBe('200%'), { timeout: 2000 });

    // 4. Dragging with zoom > 100%: pannable reframes through v-model:focal-point
    const viewport = must(area, '.storytype-focal-image__viewport');
    const leftBefore = getComputedStyle(img).left;
    viewport.dispatchEvent(
      new PointerEvent('pointerdown', { clientX: centre.x, clientY: centre.y, bubbles: true })
    );
    viewport.dispatchEvent(
      new PointerEvent('pointermove', { clientX: centre.x + 48, clientY: centre.y, bubbles: true })
    );
    viewport.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await waitFor(() => expect(getComputedStyle(img).left).not.toBe(leftBefore), { timeout: 2000 });

    // 5. After a click on the image, the wheel drives the zoom directly
    area.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    syntheticWheel(area, { deltaY: -100, clientX: centre.x, clientY: centre.y });
    await waitFor(() => expect(level.textContent).toBe('210%'), { timeout: 2000 });

    // ...and the ring that signals it sits ABOVE the picture (its own layer, a
    // z-index greater than the one of the image layer), not hidden under the
    // positioned <img>
    const ring = getComputedStyle(area, '::after');
    expect(ring.borderTopWidth).toBe('2px');
    expect(Number(ring.zIndex)).toBeGreaterThan(1);
    expect(getComputedStyle(area).outlineStyle).toBe('none');

    // 6. Restore: 100% and recentred on the focal point
    must(canvasElement, `.${ROOT}__restore`).click();
    await waitFor(() => expect(level.textContent).toBe('100%'), { timeout: 2000 });

    watcher.disconnect();
    expect(count()).toBe(0);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Variants — presets of the atom over the same src
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The 4 default variants are the SAME src with presets of focal point: the
 * play selects each thumbnail and checks the derived zoom (Detail = 310%,
 * Context = 140%) and the contrast filter of the High contrast variant.
 */
export const Variants: Story = {
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, level } = elements(canvasElement);

    // every image (the main one + 4 thumbnails) points to the SAME src
    const imgs = Array.from(canvasElement.querySelectorAll('img'));
    expect(imgs).toHaveLength(1 + DEFAULT_VARIANTS.length);
    const srcs = new Set(imgs.map(i => i.getAttribute('src')));
    expect(srcs.size).toBe(1);
    expect(canvasElement.querySelector('canvas')).toBeNull();

    const thumb = (id: string) => must(canvasElement, `[data-id="${id}"]`);

    thumb('detail').click();
    await waitFor(() => expect(level.textContent).toBe(`${DETAIL_ZOOM}%`), { timeout: 2000 });
    expect(thumb('detail').classList.contains('storytype-thumbnail-strip__item--selected')).toBe(
      true
    );

    thumb('context').click();
    await waitFor(() => expect(level.textContent).toBe(`${CONTEXT_ZOOM}%`), { timeout: 2000 });

    thumb('contrast').click();
    await waitFor(() => expect(area.style.filter).toContain('contrast'), { timeout: 2000 });
    expect(level.textContent).toBe(`${DETAIL_ZOOM}%`);

    thumb('original').click();
    await waitFor(() => expect(level.textContent).toBe('100%'), { timeout: 2000 });
    expect(area.style.filter).toBe('');
  },
};

/**
 * Two variants declared by whoever uses the component: the whole picture and
 * the subject. The strip shows two tabs with the labels of the data, and
 * selecting the second one takes the zoom to its preset.
 */
export const TwoVariants: Story = {
  name: 'Two variants',
  args: { variants: TWO_VARIANTS_MOCK },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { level } = elements(canvasElement);

    expect(variantTabs(canvasElement)).toHaveLength(2);
    expect(variantTabLabels(canvasElement)).toEqual(TWO_VARIANTS_MOCK.map(v => v.label));

    // the first variant is the whole picture
    expect(level.textContent).toBe('100%');

    // "Subject": the focal point with its own breathing room
    const subject = TWO_VARIANTS_MOCK[1];
    const subjectZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius + (subject?.padding ?? 0));
    must(canvasElement, '[data-id="subject"]').click();
    await waitFor(() => expect(level.textContent).toBe(`${subjectZoom}%`), { timeout: 2000 });
    expect(subjectZoom).toBeGreaterThan(100);
    expect(must(canvasElement, '[data-id="subject"]').getAttribute('aria-selected')).toBe('true');
  },
};

/**
 * Six variants: every framing and every filter. The strip shows six tabs,
 * selecting one takes the zoom to its preset, and the gallery lays the six
 * out in a grid of six cells.
 */
export const SixVariants: Story = {
  name: 'Six variants',
  args: { variants: SIX_VARIANTS_MOCK },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { level } = elements(canvasElement);

    expect(variantTabs(canvasElement)).toHaveLength(6);
    expect(variantTabLabels(canvasElement)).toEqual(SIX_VARIANTS_MOCK.map(v => v.label));

    expect(level.textContent).toBe('100%');
    must(canvasElement, '[data-id="tight"]').click();
    await waitFor(() => expect(level.textContent).toBe(`${DETAIL_ZOOM}%`), { timeout: 2000 });

    must(canvasElement, '[data-id="wide"]').click();
    const wideZoom = radiusToZoom(SUBJECT_FOCAL_POINT.radius + 0.3);
    await waitFor(() => expect(level.textContent).toBe(`${wideZoom}%`), { timeout: 2000 });

    // the gallery: one cell per variant, in the order of the data
    must(canvasElement, '[data-layout="gallery"]').click();
    await waitFor(() => expect(canvasElement.querySelectorAll(`.${ROOT}__cell`)).toHaveLength(6), {
      timeout: 2000,
    });
    const cells = Array.from(canvasElement.querySelectorAll<HTMLElement>(`.${ROOT}__cell`));
    expect(cells.map(cell => cell.dataset.cell)).toEqual(SIX_VARIANTS_MOCK.map(v => v.id));
    expect(
      Array.from(canvasElement.querySelectorAll(`.${ROOT}__cell-label`)).map(el =>
        el.textContent?.trim()
      )
    ).toEqual(SIX_VARIANTS_MOCK.map(v => v.label));
  },
};

/**
 * A single variant: there is nothing to choose, so the strip of variants is
 * not rendered — the viewer is the picture, the zoom and the filters.
 */
export const SingleVariant: Story = {
  name: 'Single variant',
  args: { variants: [{ id: 'whole', label: 'Whole picture', framing: 'whole' }] },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, level } = elements(canvasElement);

    expect(canvasElement.querySelector(`.${ROOT}__strip--variants`)).toBeNull();
    expect(canvasElement.querySelectorAll('[role="tab"]')).toHaveLength(0);

    // the manual zoom keeps working
    zoomInOver(area);
    await waitFor(() => expect(level.textContent).toBe('110%'), { timeout: 2000 });
  },
};

/**
 * Variants turned off (`variants: false`): for a viewer of a collection that
 * needs no presets of each picture. No strip of variants and no gallery in the
 * picker — the arrows walk the pictures.
 */
export const WithoutVariants: Story = {
  name: 'Without variants',
  args: { variants: false },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    expect(canvasElement.querySelector(`.${ROOT}__strip--variants`)).toBeNull();
    expect(canvasElement.querySelector('[data-layout="gallery"]')).toBeNull();
    expect(canvasElement.querySelector('[data-layout="focus"]')).not.toBeNull();
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Filters — non-destructive CSS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Filters applied through the CSS `filter` on the wrapper of the atom — the
 * original image is preserved (no canvas/re-encode). Sharpen uses an SVG
 * `feConvolveMatrix`.
 */
export const Filters: Story = {
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area } = elements(canvasElement);
    const filter = (f: string) => must(canvasElement, `[data-filter="${f}"]`);

    filter('grayscale').click();
    await waitFor(() => expect(area.style.filter).toContain('grayscale'), { timeout: 2000 });

    filter('contrast').click();
    await waitFor(() => expect(area.style.filter).toContain('contrast'), { timeout: 2000 });

    filter('sharpen').click();
    await waitFor(() => expect(area.style.filter).toContain('url('), { timeout: 2000 });
    const id = /url\(["']?#([^"')]+)["']?\)/.exec(area.style.filter)?.[1];
    const def = canvasElement.querySelector(`svg filter[id="${id}"]`);
    expect(def).not.toBeNull();
    expect(def?.querySelector('feConvolveMatrix')).not.toBeNull();

    filter('original').click();
    await waitFor(() => expect(area.style.filter).toBe(''), { timeout: 2000 });
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// No focal point — nothing to crop
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Without a `focalPoint` there is nothing to crop: the variants show the
 * WHOLE image (falling back to the default `radius` would give 500% at the
 * centre — a blur that is not the subject nor anything else). The manual zoom
 * keeps working as usual.
 */
export const NoFocalPoint: Story = {
  name: 'No focal point',
  args: {
    images: [{ id: 'no-focal-point', src: SAMPLE_SRC }],
  },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, level } = elements(canvasElement);
    zoomInOver(area);
    await waitFor(() => expect(level.textContent).toBe('110%'), { timeout: 2000 });
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Focus-side layout — thumbnails in a column on the right
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Thumbnails stacked in a column to the RIGHT of the main image — it makes
 * use of the width when the crop is a portrait. Everything else (zoom,
 * filters, variants) is identical to the focus layout.
 */
export const FocusSide: Story = {
  name: 'Focus side',
  args: { layout: 'focus-side' },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, img, level } = elements(canvasElement);
    const { watcher, count } = createFlickerWatcher(canvasElement, img);

    const root = must(canvasElement, `.${ROOT}`);
    expect(root.classList.contains(`${ROOT}--focus-side`)).toBe(true);

    // thumbnails stacked in a column, inside the body laid out as a row
    const body = must(canvasElement, `.${ROOT}__body`);
    expect(getComputedStyle(body).flexDirection).toBe('row');
    const strips = must(canvasElement, `.${ROOT}__strips`);
    // the strip of variants becomes a column (a vertical track) beside the main image
    const track = must(strips, '.storytype-thumbnail-strip__track');
    expect(getComputedStyle(track).flexDirection).toBe('column');

    // the zoom keeps working
    zoomInOver(area);
    await waitFor(() => expect(level.textContent).toBe('110%'), { timeout: 2000 });

    watcher.disconnect();
    expect(count()).toBe(0);
  },
};

/**
 * Focus-side WITH SEVERAL PICTURES — the combination nothing else covers.
 *
 * The strip of images only exists when there is more than one, so with the
 * default mock (1 image) the column on the right has ONE child and there is
 * nothing to squeeze. With a single image everywhere, the case of two strips
 * in a column of fixed height would never be rendered.
 *
 * The defect this catches: the two strips are shrinkable flex items in a
 * column of `height: 100%`, but the scrolling only engages on the track if
 * EVERY flex ancestor between it and the sized box has `min-height: 0`.
 * Without it the track keeps the height of its content and LEAKS out of its
 * own strip — measured at 148px — falling over the header of the strip below.
 *
 * Why this is a story and not a spec: jsdom does not compute layout, so a
 * spec would pass with the defect present. These stories run in a real
 * Chromium, where `getBoundingClientRect` measures.
 */
export const FocusSideWithSeveralPictures: Story = {
  name: 'Focus side with several pictures',
  args: {
    images: PORTRAIT_COLLECTION_MOCK,
    layout: 'focus-side',
    title: 'Photos of the subject',
    labels: PHOTO_LABELS_MOCK,
  },
  play: async ({ canvasElement }) => {
    // Its own wait, not `waitUntilLoaded`: what this test measures is the
    // geometry of the strips, which depends on the THUMBNAILS being loaded —
    // not only on the main image.
    await waitFor(
      () => {
        const imgs = Array.from(canvasElement.querySelectorAll<HTMLImageElement>(`.${ROOT} img`));
        expect(imgs.length).toBeGreaterThanOrEqual(5); // the main one + 4 thumbnails
        expect(imgs.every(i => i.complete && i.naturalWidth > 0)).toBe(true);
        expect(canvasElement.querySelector('.storytype-focal-image__skeleton')).toBeNull();
      },
      { timeout: 30_000 }
    );

    // With several pictures BOTH strips exist — that is what creates the case.
    const imagesStrip = must(canvasElement, `.${ROOT}__strip--images`);
    const variantsStrip = must(canvasElement, `.${ROOT}__strip--variants`);

    // 1px of slack for subpixels; the defect measured 148px.
    const SLACK = 1;

    // No track may leak out of its own strip: when space is short the right
    // thing is to scroll inside, not to overflow over whoever comes next.
    for (const [name, strip] of [
      ['images', imagesStrip],
      ['variants', variantsStrip],
    ] as const) {
      const track = must(strip, '.storytype-thumbnail-strip__track');
      const leak = track.getBoundingClientRect().bottom - strip.getBoundingClientRect().bottom;
      expect(
        leak,
        `the track of the strip of ${name} leaked ${Math.round(leak)}px out of its own box`
      ).toBeLessThanOrEqual(SLACK);
    }

    // And the two strips may not overlap.
    const overlap =
      imagesStrip.getBoundingClientRect().bottom - variantsStrip.getBoundingClientRect().top;
    expect(overlap, `the strips overlap by ${Math.round(overlap)}px`).toBeLessThanOrEqual(SLACK);

    // The label of the strip of variants has to stay readable in the narrow
    // column — truncated to the point of becoming "VA…" it tells nothing.
    const label = must(variantsStrip, '.storytype-thumbnail-strip__label');
    expect(label.getBoundingClientRect().width).toBeGreaterThan(60);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Gallery layout — each cell with its own camera, or all of them in sync
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The DEFAULT gallery: every variant, large, in a grid, with no main image —
 * to compare without clicking — and each cell with its own camera. The play
 * gives a Ctrl+wheel over the Detail cell and checks that only ITS `<img>`
 * changed size — Original, Context and High contrast stay on their presets.
 */
export const Gallery: Story = {
  args: { layout: 'gallery' },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        const imgs = Array.from(canvasElement.querySelectorAll('img'));
        expect(imgs).toHaveLength(4);
        for (const img of imgs) expect(img.complete && img.naturalWidth > 0).toBe(true);
      },
      { timeout: 10000 }
    );

    const imgOf = (id: string) => must<HTMLImageElement>(canvasElement, `[data-cell="${id}"] img`);
    const widths = (): Record<string, number> =>
      Object.fromEntries(
        DEFAULT_VARIANTS.map(v => [v.id, Number.parseFloat(getComputedStyle(imgOf(v.id)).width)])
      );
    const widthOf = (all: Record<string, number>, id: string): number => {
      const width = all[id];
      if (width === undefined) throw new Error(`No width for "${id}"`);
      return width;
    };

    // The atom starts in `object-fit` and only after measuring the cell moves
    // to the transform mode (an absolute img in px). The reference only holds
    // from then on: the three cropped cells have to be positioned.
    await waitFor(
      () => {
        for (const id of ['context', 'detail', 'contrast']) {
          expect(getComputedStyle(imgOf(id)).position).toBe('absolute');
        }
      },
      { timeout: 5000 }
    );
    const before = widths();
    const originalStyleBefore = imgOf('original').getAttribute('style');

    zoomInOver(must(canvasElement, '[data-cell="detail"]'));

    await waitFor(
      () => {
        const after = widths();
        expect(widthOf(after, 'detail')).toBeGreaterThan(widthOf(before, 'detail') + 1);
        expect(Math.abs(widthOf(after, 'context') - widthOf(before, 'context'))).toBeLessThan(1);
        expect(Math.abs(widthOf(after, 'contrast') - widthOf(before, 'contrast'))).toBeLessThan(1);
        expect(imgOf('original').getAttribute('style')).toBe(originalStyleBefore);
      },
      { timeout: 2000 }
    );

    // the main camera (the badge) is not touched by a gesture on a cell
    expect(must(canvasElement, `.${ROOT}__zoom-level`).textContent).toBe('100%');
  },
};

/**
 * With `syncedGallery`, the cells share a single {focal, zoom}: moving one
 * moves all of them — to compare the SAME framing under each treatment. The
 * play gives a Ctrl+wheel over the Detail cell and checks the SYNC: every
 * cell renders the same `{focal, zoom}` (identical crops), still the SAME src
 * in all of them (never a second image, never a canvas).
 */
export const SyncedGallery: Story = {
  name: 'Synced gallery',
  args: { layout: 'gallery', syncedGallery: true },
  play: async ({ canvasElement }) => {
    // no main image: wait for the 4 cells to load
    await waitFor(
      () => {
        const imgs = Array.from(canvasElement.querySelectorAll('img'));
        expect(imgs).toHaveLength(4);
        for (const img of imgs) expect(img.complete && img.naturalWidth > 0).toBe(true);
        expect(canvasElement.querySelector('.storytype-focal-image__skeleton')).toBeNull();
      },
      { timeout: 10000 }
    );

    expect(canvasElement.querySelector(`.${ROOT}__area`)).toBeNull();
    expect(canvasElement.querySelector('canvas')).toBeNull();
    const imgs = Array.from(canvasElement.querySelectorAll('img'));
    expect(new Set(imgs.map(i => i.getAttribute('src'))).size).toBe(1);

    const { watcher, count } = createFlickerWatcher(canvasElement, must(canvasElement, 'img'));
    const level = must(canvasElement, `.${ROOT}__zoom-level`);

    // Ctrl+wheel over the Detail cell: it starts from the preset (310%) and takes one step
    zoomInOver(must(canvasElement, '[data-cell="detail"]'));
    const expectedZoom = DETAIL_ZOOM + 10; // 320
    await waitFor(() => expect(level.textContent).toBe(`${expectedZoom}%`), { timeout: 2000 });

    // in sync: the cells (the same size in the grid) render the SAME crop
    await waitFor(
      () => {
        const styles = Array.from(canvasElement.querySelectorAll('[data-cell] img')).map(img =>
          getComputedStyle(img)
        );
        expect(styles).toHaveLength(4);
        const reference = styles[0];
        if (!reference) throw new Error('No cell to compare with');
        const px = Number.parseFloat;
        for (const style of styles) {
          expect(Math.abs(px(style.left) - px(reference.left))).toBeLessThan(2);
          expect(Math.abs(px(style.top) - px(reference.top))).toBeLessThan(2);
          expect(Math.abs(px(style.width) - px(reference.width))).toBeLessThan(2);
        }
      },
      { timeout: 2000 }
    );

    watcher.disconnect();
    expect(count()).toBe(0);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Immersive layout — the chrome as an auto-hide overlay
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The image takes 100% (no padding, no fixed top bar); the chip, the level,
 * Restore, the filters and the picker become an auto-hide overlay, like a
 * video player. The play moves the pointer (the overlay shows) and waits for
 * the ~2s of idleness to hide the chrome — REAL timers + waitFor. `Esc` does
 * not leave the immersive layout; the way out is the picker.
 */
export const Immersive: Story = {
  args: { layout: 'immersive' },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, img } = elements(canvasElement);
    const { watcher, count } = createFlickerWatcher(canvasElement, img);

    const root = must(canvasElement, `.${ROOT}`);
    expect(root.classList.contains(`${ROOT}--immersive`)).toBe(true);
    expect(canvasElement.querySelector(`.${ROOT}__strips`)).toBeNull();

    const header = must(canvasElement, `.${ROOT}__header`);
    expect(header.classList.contains(`${ROOT}__overlay`)).toBe(true);

    const hidden = () => header.classList.contains(`${ROOT}__overlay--hidden`);
    const rect = area.getBoundingClientRect();

    // moving the pointer shows the chrome
    area.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        bubbles: true,
      })
    );
    await waitFor(() => expect(hidden()).toBe(false), { timeout: 2000 });

    // ~2s of idleness hides it (real timers)
    await waitFor(() => expect(hidden()).toBe(true), {
      timeout: OVERLAY_AUTO_HIDE_MS + 3000,
    });

    // a new movement brings the chrome back
    area.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: rect.left + rect.width / 3,
        clientY: rect.top + rect.height / 3,
        bubbles: true,
      })
    );
    await waitFor(() => expect(hidden()).toBe(false), { timeout: 2000 });

    watcher.disconnect();
    expect(count()).toBe(0);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Immersive — side navigation between variants (arrows ‹ › + ←/→)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Side arrows laid over the edges (the affordance of a carousel, NEVER a
 * carousel of separate slides): the variants are presets of the SAME src, so
 * the change animates the crop travelling over the same picture (the
 * `smoothTransition` of the atom). The play clicks the arrows, uses ←/→ (the
 * shortcuts hold even with the chrome hidden), checks the short-lived label
 * "Name · n/4" and the endless circling — with the flicker watcher on the
 * whole time.
 */
export const ImmersiveNavigation: Story = {
  name: 'Immersive navigation',
  args: { layout: 'immersive' },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const { area, img, level } = elements(canvasElement);
    const { watcher, count } = createFlickerWatcher(canvasElement, img);

    const arrow = (which: string) => must(canvasElement, `.${ROOT}__arrow--${which}`);
    expect(arrow('previous').getAttribute('aria-label')).toBe(IMAGE_VIEWER_LABELS.previousVariant);
    expect(arrow('next').getAttribute('aria-label')).toBe(IMAGE_VIEWER_LABELS.nextVariant);

    // 1. Next arrow: Original → Context, with the short-lived label "Context · 2/4"
    arrow('next').click();
    await waitFor(() => expect(level.textContent).toBe(`${CONTEXT_ZOOM}%`), { timeout: 2000 });
    const label = must(canvasElement, `.${ROOT}__ephemeral-label`);
    expect(label.textContent?.trim()).toBe(`${IMAGE_VIEWER_LABELS.variants.context} · 2/4`);

    // 2. Next arrow again: Context → Detail
    arrow('next').click();
    await waitFor(() => expect(level.textContent).toBe(`${DETAIL_ZOOM}%`), { timeout: 2000 });

    // 3. → (keyboard): Detail → High contrast; the camera transition is on the <img>
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await waitFor(() => expect(area.style.filter).toContain('contrast'), { timeout: 2000 });
    expect(level.textContent).toBe(`${DETAIL_ZOOM}%`);
    // waitFor, not a direct expect: the crop (and with it the transition,
    // which only exists in the crop branch of the atom) depends on the
    // measurement of the ResizeObserver, which is only delivered in a frame —
    // and the rest of this play resolves in microtasks.
    await waitFor(
      () =>
        expect(getComputedStyle(img).transitionDuration).toContain(
          `${SMOOTH_TRANSITION_MS / 1000}s`
        ),
      { timeout: 2000 }
    );

    // 4. → circles: High contrast → Original (endless)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await waitFor(() => expect(level.textContent).toBe('100%'), { timeout: 2000 });
    expect(area.style.filter).toBe('');

    // 5. ← circles backwards: Original → High contrast
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await waitFor(() => expect(area.style.filter).toContain('contrast'), { timeout: 2000 });
    expect(level.textContent).toBe(`${DETAIL_ZOOM}%`);

    watcher.disconnect();
    expect(count()).toBe(0);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Compact — responsiveness by the MEASURED width (a narrow panel)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The organism in a panel of 360px: the compact mode derives from the
 * MEASURED width (its own ResizeObserver, never a viewport media query). The
 * header wraps into lines with `flex-wrap` (nothing overlaps), the chip
 * truncates with an ellipsis and Restore/Full screen are icon only, keeping
 * the `aria-label`.
 */
export const Compact: Story = {
  args: { label: 'Balloon 07 · North field — approach along the river' },
  // the stage of the meta gives the height; this one only narrows — and has to pass the height on
  decorators: [
    () => ({
      template:
        '<div style="width: 360px; height: 100%; display: flex; flex-direction: column;"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);

    const root = must(canvasElement, `.${ROOT}`);
    await waitFor(() => expect(root.classList.contains(`${ROOT}--compact`)).toBe(true), {
      timeout: 2000,
    });

    // the header wraps into lines and nothing overflows/overlaps horizontally
    const header = must(canvasElement, `.${ROOT}__header`);
    expect(getComputedStyle(header).flexWrap).toBe('wrap');
    expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);

    // the whole organism (thumbnails included) fits the width of the panel
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);

    // a long chip truncates with an ellipsis instead of leaking over its neighbours
    const chip = must(canvasElement, `.${ROOT}__label`);
    expect(getComputedStyle(chip).textOverflow).toBe('ellipsis');

    // the icon-only buttons stay accessible
    const restore = must(canvasElement, `.${ROOT}__restore`);
    const fullscreen = must(canvasElement, `.${ROOT}__fullscreen`);
    expect(restore.getAttribute('aria-label')).toBeTruthy();
    expect(fullscreen.getAttribute('aria-label')).toBe(IMAGE_VIEWER_LABELS.fullscreen);
    expect(restore.textContent).not.toContain(IMAGE_VIEWER_LABELS.restore);
    expect(fullscreen.textContent).not.toContain(IMAGE_VIEWER_LABELS.fullscreen);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// A collection of pictures — the strip of images
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A SCENE with several pictures: the strip "IMAGES" shows over the bottom of
 * the picture and the one of "VARIANTS OF THIS IMAGE" right below. The header
 * gains the counter ("2 of 4") and the context chips.
 *
 * The play changes the picture through the strip and checks what survives the
 * change: with `inheritVariant`, the chosen variant is still selected on a
 * picture not visited yet (without it, a new picture opens on the first
 * variant). The check waits for the swap: the camera of the new picture is
 * only applied once it is decoded.
 */
export const SceneCollection: Story = {
  name: 'Scene collection',
  args: {
    images: SCENE_COLLECTION_MOCK,
    title: 'Pictures of the scene',
    tags: ['Taken with a phone'],
    inheritVariant: true,
  },
  play: async ({ canvasElement }) => {
    const total = SCENE_COLLECTION_MOCK.length;
    const counter = must(canvasElement, `.${ROOT}__counter`);
    expect(counter.textContent).toBe(IMAGE_VIEWER_LABELS.counter(1, total));

    // the chosen variant is a mode of analysis: it survives the change of picture
    must(canvasElement, '[data-id="detail"]').click();
    clickAt(imageTabs(canvasElement), 1);

    await waitFor(() => expect(counter.textContent).toBe(IMAGE_VIEWER_LABELS.counter(2, total)), {
      timeout: 2000,
    });
    // after the swap (the camera of the new picture is applied once it is decoded)
    await waitFor(
      () =>
        expect(must(canvasElement, `.${ROOT}__area img`).getAttribute('src')).toBe(
          SCENE_COLLECTION_MOCK[1]?.src
        ),
      { timeout: TRANSITION_WAIT }
    );
    expect(must(canvasElement, '[data-id="detail"]').getAttribute('aria-selected')).toBe('true');
  },
};

/**
 * ⚠️ **The deadline of the transition is WIDE ON PURPOSE.**
 *
 * It used to be 1500/2000 ms, and this story failed **intermittently in the
 * full suite** — and only there: alone it always passed. A full suite runs
 * several Chromium pages at the same time, and a page that is not visible has
 * `requestAnimationFrame` and transitions **throttled** by the browser, so the
 * real crossfade may take far longer than the time the animation asks for.
 *
 * What was NOT done: loosening the assertion. It is the value of the case —
 * the two layers coexist during the swap, and at the end one is left, opaque,
 * with no skeleton. What was loosened is the **clock**, which is not what the
 * test exists to measure. A wide deadline still fails whoever breaks the
 * transition; it only stops failing whoever has a busy machine.
 */
const TRANSITION_WAIT = 8000;

/**
 * The change of picture is a CROSSFADE, never a skeleton in between: the
 * layer of the picture that leaves stays on screen until the one that enters
 * is decoded, and the two cross in ~220ms. The play watches the new layer from
 * the first frame to the end of the transition and fails if at any moment it
 * showed the skeleton.
 */
export const CollectionTransition: Story = {
  name: 'Collection transition',
  args: { images: SCENE_COLLECTION_MOCK, title: 'Pictures of the scene' },
  play: async ({ canvasElement }) => {
    await waitUntilLoaded(canvasElement);
    const oldSrc = SCENE_COLLECTION_MOCK[0]?.src;
    const newSrc = SCENE_COLLECTION_MOCK[1]?.src;
    expect(oldSrc).toBeTruthy();
    expect(newSrc).toBeTruthy();
    expect(newSrc).not.toBe(oldSrc);

    const layers = () => Array.from(canvasElement.querySelectorAll<HTMLElement>(`.${ROOT}__layer`));
    expect(layers()).toHaveLength(1);

    let skeletonOnTheNewOne = 0;
    const watcher = new MutationObserver(() => {
      const newest = layers().at(-1);
      if (
        newest?.dataset.src === newSrc &&
        newest?.querySelector('.storytype-focal-image__skeleton')
      ) {
        skeletonOnTheNewOne++;
      }
    });
    watcher.observe(canvasElement, { subtree: true, childList: true, attributes: true });

    clickAt(imageTabs(canvasElement), 1);

    // during the swap the two layers coexist: the old one leaving, the new one entering
    await waitFor(() => expect(layers().length).toBe(2), { timeout: TRANSITION_WAIT });
    const [leaving, entering] = layers();
    expect(leaving?.dataset.src).toBe(oldSrc);
    expect(entering?.dataset.src).toBe(newSrc);

    // at the end: only the new one, opaque, and the old one is gone
    await waitFor(
      () => {
        const [only, ...others] = layers();
        expect(others).toHaveLength(0);
        expect(only?.dataset.src).toBe(newSrc);
        expect(only ? getComputedStyle(only).opacity : '').toBe('1');
      },
      { timeout: TRANSITION_WAIT }
    );

    watcher.disconnect();
    expect(skeletonOnTheNewOne).toBe(0);
  },
};

/**
 * Photos of ONE subject: the SAME subject from four angles (front,
 * three-quarter left, left side, right side), each picture with the subject
 * as its focal point and the caption of the angle under the thumbnail.
 *
 * The texts ("Photos", "Subject in context", "Close crop", "Original photo
 * preserved") come from outside, through the `labels` prop: the domain and
 * i18n stay OUT of the component — the host application chooses the
 * vocabulary.
 *
 * The play walks through the pictures and checks that, with
 * `inheritVariant`, the close crop stays selected from one to the next (the
 * focal point changes with the picture) and that the caption of the angle is
 * in the strip.
 */
export const PortraitCollection: Story = {
  name: 'Portrait collection',
  args: {
    images: PORTRAIT_COLLECTION_MOCK,
    index: 1,
    title: 'Photos of the subject',
    tags: ['Taken with a phone'],
    labels: PHOTO_LABELS_MOCK,
    inheritVariant: true,
  },
  play: async ({ canvasElement }) => {
    const total = PORTRAIT_COLLECTION_MOCK.length;
    const strip = must(canvasElement, `.${ROOT}__strip--images`);
    const captions = Array.from(
      strip.querySelectorAll('.storytype-thumbnail-strip__item-label')
    ).map(el => el.textContent?.trim());
    expect(captions).toEqual(PORTRAIT_COLLECTION_MOCK.map(image => image.caption));
    expect(captions).toEqual(['Front', 'Three-quarter left', 'Left side', 'Right side']);

    const counter = must(canvasElement, `.${ROOT}__counter`);
    expect(counter.textContent).toBe(IMAGE_VIEWER_LABELS.counter(2, total));

    // the vocabulary of photos in the variants and in the footer
    expect(canvasElement.textContent).toContain(PHOTO_LABELS_MOCK.variants?.detail);
    expect(canvasElement.textContent).toContain(PHOTO_LABELS_MOCK.imagePreserved);
    expect(canvasElement.textContent).toContain('Close crop');
    expect(canvasElement.textContent).toContain('Original photo preserved');

    // the close crop follows the subject of EACH picture: on the left side the
    // subject sits further to the left than on the front
    must(canvasElement, '[data-id="detail"]').click();
    const photos = imageTabs(canvasElement);
    clickAt(photos, 0);
    await waitFor(() => expect(counter.textContent).toBe(IMAGE_VIEWER_LABELS.counter(1, total)), {
      timeout: 2000,
    });
    clickAt(photos, 2);
    await waitFor(() => expect(counter.textContent).toBe(IMAGE_VIEWER_LABELS.counter(3, total)), {
      timeout: 2000,
    });
    // after the swap: still the close crop, now on the focal point of the third photo
    await waitFor(
      () =>
        expect(must(canvasElement, `.${ROOT}__area img`).getAttribute('src')).toBe(
          PORTRAIT_COLLECTION_MOCK[2]?.src
        ),
      { timeout: TRANSITION_WAIT }
    );
    expect(must(canvasElement, '[data-id="detail"]').getAttribute('aria-selected')).toBe('true');
    expect(must(canvasElement, `.${ROOT}__zoom-level`).textContent).toBe(
      `${radiusToZoom(PORTRAIT_COLLECTION_MOCK[2]?.focalPoint?.radius ?? 0.5)}%`
    );
  },
};

/**
 * Tab order and keyboard, measured in a real Chromium. The tablist pattern:
 * each strip is ONE Tab stop (the selected picture/variant), the arrows ‹ ›
 * stay out of the order and ←/→ walk inside the strip taking the FOCUS along
 * (roving tabindex).
 *
 * The expected sequence from "Restore": Copy image → Full screen → 4 layouts
 * → the selected picture → the selected variant → 4 filters.
 *
 * "Copy image" comes right after "Restore" because that is where the button
 * is in the chrome — it is the most used action, and whoever walks by
 * keyboard reaches it before full screen and the layouts.
 */
export const KeyboardNavigation: Story = {
  name: 'Keyboard navigation',
  args: {
    images: PORTRAIT_COLLECTION_MOCK,
    title: 'Photos of the subject',
    labels: PHOTO_LABELS_MOCK,
  },
  play: async ({ canvasElement }) => {
    const active = () => document.activeElement as HTMLElement;
    const name = (el: HTMLElement) => el.getAttribute('aria-label') ?? el.textContent?.trim();
    const T = IMAGE_VIEWER_LABELS;
    const firstVariant = `${T.variantPrefix} ${T.variants.original}`;

    must(canvasElement, `.${ROOT}__restore`).focus();
    expect(name(active())).toBe(T.restore);

    const order: string[] = [];
    for (let i = 0; i < 12; i++) {
      await userEvent.tab();
      order.push(name(active()) ?? '?');
    }
    expect(order).toEqual([
      T.copy,
      T.fullscreen,
      `${T.layoutPrefix} ${T.layouts.focus}`,
      `${T.layoutPrefix} ${T.layouts['focus-side']}`,
      `${T.layoutPrefix} ${T.layouts.gallery}`,
      `${T.layoutPrefix} ${T.layouts.immersive}`,
      `${PHOTO_LABELS_MOCK.imagePrefix} 1`, // the strip of photos is ONE stop: the selected photo
      firstVariant, // the same for the variants
      PHOTO_LABELS_MOCK.filters?.original, // "Untreated"
      T.filters.grayscale,
      T.filters.contrast,
      T.filters.sharpen,
    ]);

    // Back to the strip of photos: → moves the selection AND the focus, and the main image changes
    const strip = must(canvasElement, `.${ROOT}__strip--images`);
    must(strip, '[aria-selected="true"]').focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => {
      expect(name(active())).toBe(`${PHOTO_LABELS_MOCK.imagePrefix} 2`);
      expect(active().getAttribute('aria-selected')).toBe('true');
      expect(active().getAttribute('tabindex')).toBe('0');
    });
    await waitFor(
      () =>
        expect(must(canvasElement, `.${ROOT}__area img`).getAttribute('src')).toBe(
          PORTRAIT_COLLECTION_MOCK[1]?.src
        ),
      { timeout: 2000 }
    );

    // Tab from there lands straight on the selected variant — the arrows ‹ › are not a stop
    await userEvent.tab();
    expect(name(active())).toBe(firstVariant);
    expect(active().getAttribute('role')).toBe('tab');
  },
};

/**
 * A collection in the immersive layout: the strips give way to the side
 * arrows, which now walk between IMAGES (with a single picture, they would
 * stay on the variants).
 */
export const ImmersiveCollection: Story = {
  name: 'Immersive collection',
  args: { images: SCENE_COLLECTION_MOCK, layout: 'immersive', title: 'Pictures of the scene' },
  play: async ({ canvasElement }) => {
    const next = must(canvasElement, `.${ROOT}__arrow--next`);
    expect(next.getAttribute('aria-label')).toBe(IMAGE_VIEWER_LABELS.nextImage);

    next.click();
    await waitFor(
      () =>
        expect(must(canvasElement, `.${ROOT}__area img`).getAttribute('src')).toBe(
          SCENE_COLLECTION_MOCK[1]?.src
        ),
      { timeout: 2000 }
    );
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Texts, colours and widths
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Every visible text comes from the `labels` prop: here, in Brazilian
 * Portuguese, with `IMAGE_VIEWER_LABELS_PT_BR`.
 */
export const CustomLabels: Story = {
  name: 'Custom labels (pt-BR)',
  args: {
    images: SCENE_COLLECTION_MOCK,
    title: 'Fotos da cena',
    labels: IMAGE_VIEWER_LABELS_PT_BR,
  },
  play: async ({ canvasElement }) => {
    const P = IMAGE_VIEWER_LABELS_PT_BR;
    expect(canvasElement.textContent).toContain('Imagem original preservada');
    expect(canvasElement.textContent).toContain('Alto contraste');
    expect(must(canvasElement, `.${ROOT}__counter`).textContent).toBe('1 de 4');
    expect(must(canvasElement, `.${ROOT}__fullscreen`).getAttribute('aria-label')).toBe(
      P.fullscreen
    );
    expect(must(canvasElement, `.${ROOT}__copy`).getAttribute('aria-label')).toBe('Copiar imagem');
    expect(must(canvasElement, '[data-filter="grayscale"]').textContent?.trim()).toBe('Cinza');
    expect(
      must(canvasElement, `.${ROOT}__strip--variants [role="tablist"]`).getAttribute('aria-label')
    ).toBe(P.variantsStrip);
  },
};

/**
 * The colours come from `--storytype-image-viewer-*` custom properties, set
 * on any ancestor: here the background and the muted text change, and the
 * component follows.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  // the stage of the meta gives the height; this one only themes — and has to pass the height on
  decorators: [
    () => ({
      template:
        '<div style="--storytype-image-viewer-background:#1c1917;' +
        '--storytype-image-viewer-text-muted:#fde68a;' +
        'height: 100%; display: flex; flex-direction: column;"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const root = must(canvasElement, `.${ROOT}`);
    const level = must(canvasElement, `.${ROOT}__zoom-level`);
    expect(getComputedStyle(root).backgroundColor).toBe('rgb(28, 25, 23)');
    expect(getComputedStyle(level).color).toBe('rgb(253, 230, 138)');
  },
};

/**
 * Responsive — the viewer at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard). The component takes a fixed `height`
 * here: the `100%` of the stage would have nothing to lean on. The compact
 * mode comes from the width MEASURED by each instance, not from the viewport.
 */
export const Responsive: Story = {
  ...responsiveOf(ImageVariantsViewer),
  args: { images: SCENE_COLLECTION_MOCK, title: 'Pictures of the scene', height: '420px' },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        const viewers = Array.from(canvasElement.querySelectorAll<HTMLElement>(`.${ROOT}`));
        expect(viewers).toHaveLength(3);
        for (const viewer of viewers) {
          expect(viewer.getBoundingClientRect().height).toBe(420);
          const compact = viewer.getBoundingClientRect().width < COMPACT_WIDTH;
          expect(viewer.classList.contains(`${ROOT}--compact`)).toBe(compact);
        }
        // the phone width is compact, the desktop width is not
        expect(viewers[0]?.classList.contains(`${ROOT}--compact`)).toBe(true);
        expect(viewers[2]?.classList.contains(`${ROOT}--compact`)).toBe(false);
      },
      { timeout: 5000 }
    );
  },
};
