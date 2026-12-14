import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, waitFor, within } from 'storybook/test';
import { computed, defineComponent, onMounted, onUnmounted, type PropType, ref } from 'vue';
import { responsiveOf } from '../../../../.storybook/responsive';
import { type UseImageCropReturn, useImageCrop } from '../../../composables/use-image-crop';
import {
  BROKEN_IMAGE,
  createSyntheticTestImage,
  createSyntheticTestImageFrom,
  EDGE_CASE_CENTER,
  EDGE_CASE_CORNER,
  EDGE_CASE_OVERFLOW,
  generateMockData,
  isColorClose,
  SUBJECT_FOCAL_POINT,
  SYNTHETIC_IMAGE_CONFIG,
  sampleImage,
  samplePixel,
  sampleScene,
} from './FocalImage.mock';
import type { Fit, FocalImageProps, FocalPoint } from './FocalImage.types';
import { FIT_OPTIONS, focalPointToPixels } from './FocalImage.types';
import FocalImage from './FocalImage.vue';

const ROOT = '.storytype-focal-image';
const VIEWPORT = '.storytype-focal-image__viewport';
const SKELETON = '.storytype-focal-image__skeleton';
const HANDLE = '.storytype-focal-image__resize-handle';

function query<T extends Element>(root: Element, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (!found) throw new Error(`FocalImage story: "${selector}" not found`);
  return found;
}

// ─────────────────────────────────────────────────────────────────────────────
// Play helpers — sampling a pixel through the CSS crop
//
// The component renders the crop with CSS size and position over the original
// <img>. To know WHICH pixel of the original image sits at a point of the
// viewport, the transform is inverted and the natural image is sampled there.
// ─────────────────────────────────────────────────────────────────────────────

// The synthetic image draws a crosshair at the exact centre of the ball, so the
// sample is taken on the DIAGONAL of the centre — off the arms of the crosshair
// (which follow the axes), but still inside the ball.

async function sampleViewportCenter(container: HTMLElement) {
  const img = query<HTMLImageElement>(container, 'img');
  const viewport = query<HTMLElement>(container, VIEWPORT);
  const rect = viewport.getBoundingClientRect();
  const style = getComputedStyle(img);
  const scaleX = parseFloat(style.width) / img.naturalWidth;
  const scaleY = parseFloat(style.height) / img.naturalHeight;
  const nx = (rect.width / 2 - parseFloat(style.left)) / scaleX / img.naturalWidth;
  const ny = (rect.height / 2 - parseFloat(style.top)) / scaleY / img.naturalHeight;
  const offset = 24; // px of the original image, on the diagonal
  return samplePixel(img, nx + offset / img.naturalWidth, ny + offset / img.naturalHeight);
}

function sampleCanvasCenter(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('FocalImage story: 2d canvas context not available');
  const offset = Math.floor(canvas.width * 0.08); // diagonal, off the crosshair
  const [r, g, b, a] = ctx.getImageData(
    Math.floor(canvas.width / 2) + offset,
    Math.floor(canvas.height / 2) + offset,
    1,
    1
  ).data;
  return { r, g, b, a };
}

// ─────────────────────────────────────────────────────────────────────────────
// DebugPanel — a development utility that shows the pipeline of useImageCrop
// (used only by the PipelineDebug story)
// ─────────────────────────────────────────────────────────────────────────────

const DebugPanel = defineComponent({
  name: 'DebugPanel',
  props: {
    debug: { type: Object as PropType<UseImageCropReturn>, required: true },
    title: { type: String, default: 'useImageCrop' },
  },
  computed: {
    rows(): [string, string, string][] {
      const d = this.debug;
      const r = (n?: number) => n?.toFixed(0) ?? '–';
      const f = (n?: number) => n?.toFixed(3) ?? '–';
      return [
        [
          'focusArea',
          `${r(d.focusArea?.x)},${r(d.focusArea?.y)} ${r(d.focusArea?.width)}×${r(d.focusArea?.height)}`,
          '#fbbf24',
        ],
        [
          'usableArea',
          `${r(d.usableFocusArea?.x)},${r(d.usableFocusArea?.y)} ${r(d.usableFocusArea?.width)}×${r(d.usableFocusArea?.height)}`,
          '#34d399',
        ],
        [
          'crop',
          `${r(d.cropRegion?.x)},${r(d.cropRegion?.y)} ${r(d.cropRegion?.width)}×${r(d.cropRegion?.height)}`,
          '#818cf8',
        ],
        ['scale', f(d.renderTransform?.scale), '#f472b6'],
        ['offset', `${f(d.renderTransform?.offsetX)}, ${f(d.renderTransform?.offsetY)}`, '#fb923c'],
        ['viewport', d.viewportSource ?? '–', '#38bdf8'],
      ];
    },
  },
  template: `
    <div style="font-family:monospace;font-size:10px;background:#0f172a;color:#cbd5e1;border-radius:6px;padding:10px 12px;min-width:190px;line-height:1.75">
      <p style="margin:0 0 7px 0;font-size:11px;font-weight:700;color:#e2e8f0;letter-spacing:.05em;text-transform:uppercase">
        {{ title }}
      </p>
      <template v-if="debug.isReady">
        <div v-for="[label, val, color] in rows" :key="label" style="margin-bottom:2px">
          <span style="color:#cbd5e1">{{ label }}</span>
          <span :style="{ color, marginLeft:'6px' }">{{ val }}</span>
        </div>
      </template>
      <span v-else style="color:#fca5a5">⚠ not ready</span>
    </div>
  `,
});

// ─────────────────────────────────────────────────────────────────────────────
// Meta
// ─────────────────────────────────────────────────────────────────────────────

const meta: Meta<typeof FocalImage> = {
  title: '01 - Atoms/FocalImage',
  component: FocalImage,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An atom that shows images, with loading, error, a crop that follows a focal point and streaming. ' +
          'It renders a native `<img>` + CSS (nothing is encoded again); when streaming it uses a canvas ' +
          'to hold the last frame until the next one (no flicker).\n\n' +
          '## The two orthogonal axes\n\n' +
          '- **`focalPoint`** — *what* to preserve: a point of interest normalised to 0–1, with a ' +
          '`radius`/`padding` relative to the shorter side. `viewportSource` sets the reference of the crop: ' +
          '`intended` honours the spatial intent (what falls outside becomes `background`), `available` uses ' +
          'real pixels only. Default per fit: `cover → available`, the others → `intended`.\n' +
          '- **`streaming`** — *how* to change the image: continuous frames with no skeleton between them.\n\n' +
          'Dimensions: a `width`/`height` in px counts as declared; fluid values (`%`, `auto`) ' +
          'are measured by a ResizeObserver.\n\n' +
          '## Example\n\n' +
          '```vue\n' +
          '<FocalImage\n' +
          '  image="https://example.com/landscape.jpg"\n' +
          '  alt="Landscape"\n' +
          '  width="200px"\n' +
          '  height="300px"\n' +
          '  fit="cover"\n' +
          '  :focal-point="{ x: 0.8, y: 0.8, radius: 0.15 }"\n' +
          '/>\n' +
          '```',
      },
    },
  },
  argTypes: {
    image: {
      control: 'text',
      description: 'URL or path of the image',
      table: { type: { summary: 'string' } },
    },
    alt: {
      control: 'text',
      description: 'Alternative text, for accessibility',
      table: { type: { summary: 'string' }, defaultValue: { summary: '""' } },
    },
    width: {
      control: 'text',
      description: 'Width of the container (px is declared; fluid is measured)',
      table: { type: { summary: 'string | number' }, defaultValue: { summary: '"100%"' } },
    },
    height: {
      control: 'text',
      description: 'Height of the container (px is declared; fluid is measured)',
      table: { type: { summary: 'string | number' }, defaultValue: { summary: '"auto"' } },
    },
    fit: {
      control: 'select',
      options: [...FIT_OPTIONS],
      description: 'How the image fits the container',
      table: { type: { summary: 'Fit' }, defaultValue: { summary: '"contain"' } },
    },
    focalPoint: {
      control: 'object',
      description:
        'Focal point for dynamic cropping. `x`, `y` from 0 to 1 set the centre of interest; ' +
        '`radius` (0–1 of the shorter side, default 0.1) is the minimum area always visible; ' +
        '`padding` (0–1, default 0) gives extra room; `viewportSource` picks the reference ' +
        "(`'intended'` | `'available'`); `background` (only with `intended`) paints what falls outside.",
      table: {
        type: { summary: 'FocalPoint' },
        defaultValue: { summary: 'undefined' },
      },
    },
    streaming: {
      control: 'boolean',
      description:
        'The changes of `image` are continuous frames: a canvas with no flicker, no skeleton between frames',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    pannable: {
      control: 'boolean',
      description:
        'Dragging the image edits the focal point through v-model:focal-point (the parent owns the state)',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    resizable: {
      control: 'boolean',
      description:
        'Resize by any edge (corners and Ctrl+edge keep the proportion); measured wins over declared',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    smoothTransition: {
      control: 'boolean',
      description:
        'Camera transition between framings of the same picture (`true` = 300ms, or a duration in ms)',
      table: { type: { summary: 'boolean | number' }, defaultValue: { summary: 'false' } },
    },
    lazy: {
      control: 'boolean',
      description: 'The native loading="lazy" (opt-in; the default is eager)',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    minimalLoadingDisplayEffect: {
      control: 'number',
      description: 'Minimum time (ms) to show the loading effect',
      table: { type: { summary: 'number' }, defaultValue: { summary: '200' } },
    },
    disableLoadingEffect: {
      control: 'boolean',
      description: 'Turns the loading effect off',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
    drawFocalPoint: {
      control: 'boolean',
      description: 'Draws an overlay that marks the area of the focal point (debug)',
      table: { type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
    },
  },
} satisfies Meta<typeof FocalImage>;

export default meta;
type Story = StoryObj<typeof FocalImage>;

// ─────────────────────────────────────────────────────────────────────────────
// Basic states
// ─────────────────────────────────────────────────────────────────────────────

export const Default: Story = {
  args: {
    image: sampleImage({ width: 800, height: 600 }),
    alt: 'Sample image',
    width: '400px',
    height: '300px',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByAltText('Sample image')).toBeInTheDocument(), {
      timeout: 5000,
    });
  },
};

/** The five fit modes side by side, with the same synthetic image. */
export const Fits: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      return { syntheticSrc: createSyntheticTestImage(), fits: FIT_OPTIONS };
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(5, 220px); gap: 16px;">
        <div v-for="fit in fits" :key="fit">
          <p style="margin: 0 0 8px 0; font-weight: 600; font-family: monospace;">{{ fit }}</p>
          <div style="border: 2px solid #94a3b8; border-radius: 8px; overflow: hidden; display: inline-block;">
            <FocalImage :image="syntheticSrc" :alt="'fit-' + fit" :fit="fit"
              width="220px" height="150px" disable-loading-effect />
          </div>
        </div>
      </div>
    `,
  }),
};

export const ErrorState: Story = {
  args: {
    image: BROKEN_IMAGE,
    alt: 'Image that will fail',
    width: '400px',
    height: '300px',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    /*
     * No network in this proof, and so no deadline of its own. A made-up host
     * name would measure the DNS resolver instead of the component — and behind
     * a captive portal or a wildcard DNS the invented name either takes for
     * ever or **resolves**, and the story of the ERROR becomes the story of the
     * loading. The broken `data:` fires the same `error` by failing to decode,
     * and the default deadline of `waitFor` is plenty.
     */
    await waitFor(() => expect(canvas.getByText(/error loading image/i)).toBeInTheDocument());
  },
};

export const Loading: Story = {
  args: {
    image: sampleImage({ width: 800, height: 600, caption: 'With loading', hue: 280 }),
    alt: 'Image with a minimum loading time',
    width: '400px',
    height: '300px',
    minimalLoadingDisplayEffect: 2000,
  },
};

export const WithoutLoading: Story = {
  args: {
    image: sampleImage({ width: 400, height: 300, caption: 'No loading', hue: 340 }),
    alt: 'Image without loading',
    width: '400px',
    height: '300px',
    disableLoadingEffect: true,
  },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector(SKELETON)).toBeNull();
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Focal point
// ─────────────────────────────────────────────────────────────────────────────

// The focal point on the subject of the sample landscape (a hot-air balloon,
// high on the right) — see FocalImage.mock.ts (SUBJECT_FOCAL_POINT).

interface FocalPointCase {
  label: string;
  fp?: FocalPoint;
  color: string;
  fit?: Fit;
  note: string;
}

export const WithFocalPoint: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const subject = SUBJECT_FOCAL_POINT;
      const cases: FocalPointCase[] = [
        { label: 'No focal point', fp: undefined, color: '#94a3b8', note: 'plain cover' },
        {
          label: 'Subject (tight crop)',
          fp: { ...subject },
          color: '#ef4444',
          note: 'radius = the box around the subject',
        },
        {
          label: 'Subject with room',
          fp: { ...subject, padding: 0.15 },
          color: '#10b981',
          note: 'padding gives context around it',
        },
        {
          label: 'Subject with the intent honoured',
          fp: { ...subject, padding: 0.25, viewportSource: 'intended', background: '#0f172a' },
          color: '#818cf8',
          fit: 'contain',
          note: 'subject near the top: the intent overflows and becomes background (contain)',
        },
      ];
      return { cases, scene: sampleScene() };
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(4, 220px); gap: 16px;">
        <div v-for="item in cases" :key="item.label">
          <p style="margin: 0 0 8px 0; font-weight: 600;">{{ item.label }}</p>
          <div :style="{ border: '2px solid ' + item.color, borderRadius: '8px', overflow: 'hidden', display: 'inline-block' }">
            <FocalImage :image="scene" :alt="item.label" :fit="item.fit ?? 'cover'"
              width="200px" height="300px" :focal-point="item.fp"
              disable-loading-effect :draw-focal-point="!!item.fp" />
          </div>
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #555;">{{ item.note }}</p>
          <p style="margin: 4px 0 0 0; font-size: 11px; color: #555; font-family: monospace; overflow-wrap: anywhere;">
            {{ item.fp ? JSON.stringify(item.fp) : '—' }}
          </p>
        </div>
      </div>
    `,
  }),
};

/**
 * The one "mode" of the crop: `intended` honours the spatial intent and paints
 * what falls outside with `background`; `available` uses real pixels only.
 */
export const ViewportSources: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const syntheticSrc = createSyntheticTestImageFrom(EDGE_CASE_OVERFLOW);
      const base = { x: 0.05, y: 0.05, radius: 0.083, padding: 0.4 };
      const cases: { label: string; fp: FocalPoint; note: string }[] = [
        {
          label: "viewportSource: 'intended'",
          fp: { ...base, viewportSource: 'intended', background: '#0f172a' },
          note: 'the intent goes past the image → what falls outside becomes background',
        },
        {
          label: "viewportSource: 'available'",
          fp: { ...base, viewportSource: 'available' },
          note: 'real pixels only → never produces fill',
        },
      ];
      return { syntheticSrc, cases };
    },
    template: `
      <div style="display: flex; gap: 24px;">
        <div v-for="item in cases" :key="item.label" style="max-width: 240px;">
          <p style="margin: 0 0 8px 0; font-weight: 600; font-family: monospace;">{{ item.label }}</p>
          <div style="border: 2px solid #94a3b8; border-radius: 8px; overflow: hidden; display: inline-block;">
            <FocalImage :image="syntheticSrc" :alt="item.label" fit="contain"
              width="220px" height="300px" :focal-point="item.fp"
              disable-loading-effect draw-focal-point />
          </div>
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #555;">{{ item.note }}</p>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        const viewports = canvasElement.querySelectorAll<HTMLElement>(VIEWPORT);
        expect(viewports.length).toBe(2);
        // intended paints what falls outside; available never does
        expect(viewports[0].style.backgroundColor).not.toBe('');
        expect(viewports[1].style.backgroundColor).toBe('');
      },
      { timeout: 5000 }
    );
  },
};

/** Behaviour at the edges: centre (trivial), corner (clamp) and overflow (fill). */
export const FocalPointAtTheEdge: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const cases: { label: string; src: string; fp: FocalPoint; color: string }[] = [
        {
          label: 'Centre (trivial)',
          src: createSyntheticTestImageFrom(EDGE_CASE_CENTER),
          fp: { x: 0.5, y: 0.5, radius: 0.133, padding: 0.05 },
          color: '#10b981',
        },
        {
          label: 'Corner (clamp at the edge)',
          src: createSyntheticTestImageFrom(EDGE_CASE_CORNER),
          fp: { x: 0.08, y: 0.5, radius: 0.1 },
          color: '#f59e0b',
        },
        {
          label: 'Overflow (intended + background)',
          src: createSyntheticTestImageFrom(EDGE_CASE_OVERFLOW),
          fp: {
            x: 0.05,
            y: 0.05,
            radius: 0.083,
            padding: 0.4,
            viewportSource: 'intended',
            background: '#0f172a',
          },
          color: '#818cf8',
        },
      ];
      return { cases };
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 240px); gap: 16px;">
        <div v-for="item in cases" :key="item.label">
          <p style="margin: 0 0 8px 0; font-weight: 600;">{{ item.label }}</p>
          <div :style="{ border: '2px solid ' + item.color, borderRadius: '8px', overflow: 'hidden', display: 'inline-block' }">
            <FocalImage :image="item.src" :alt="item.label" fit="cover"
              width="200px" height="300px" :focal-point="item.fp"
              disable-loading-effect draw-focal-point />
          </div>
          <p style="margin: 8px 0 0 0; font-size: 12px; color: #555; font-family: monospace; overflow-wrap: anywhere;">
            {{ JSON.stringify(item.fp) }}
          </p>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    // In the trivial case (focal point at the centre), the centre of the viewport must be the ball
    await waitFor(
      async () => {
        const first = query<HTMLElement>(canvasElement, ROOT);
        const pixel = await sampleViewportCenter(first);
        expect(isColorClose(pixel, EDGE_CASE_CENTER.target.color)).toBe(true);
      },
      { timeout: 5000 }
    );
  },
};

/** A reactive change of props: the image changes every 2.5s with no ghost state. */
export const DynamicImage: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const images = [
        sampleImage({ width: 800, height: 600, caption: 'First', hue: 210 }),
        sampleImage({ width: 800, height: 600, caption: 'Second', hue: 100 }),
        sampleImage({ width: 800, height: 600, caption: 'Third', hue: 20 }),
      ];
      const index = ref(0);
      let timer: ReturnType<typeof setInterval>;
      onMounted(() => {
        timer = setInterval(() => {
          index.value = (index.value + 1) % images.length;
        }, 2500);
      });
      onUnmounted(() => clearInterval(timer));
      return { images, index };
    },
    template: `
      <div>
        <p style="margin: 0 0 8px 0; color: #555; font-size: 14px;">
          Image {{ index + 1 }} of {{ images.length }} — changes every 2.5s
        </p>
        <FocalImage :image="images[index]" alt="Dynamic image"
          width="400px" height="300px" fit="cover" :minimal-loading-display-effect="100" />
      </div>
    `,
  }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Interactivity — pannable (v-model:focal-point) and resizable
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Dragging the image EDITS the focal point through `v-model:focal-point` — the
 * atom inverts the transform of the crop and emits `update:focalPoint`; the
 * state belongs to the parent. A use for it: someone correcting the framing
 * that an automatic detection proposed.
 */
export const Pannable: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const focalPoint = ref<FocalPoint>({ ...SUBJECT_FOCAL_POINT, padding: 0.1 });
      return { focalPoint, scene: sampleScene() };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start;">
        <div>
          <p style="margin: 0 0 8px 0; color: #555; font-size: 14px;">
            Drag the image to reframe it (it starts on the balloon)
          </p>
          <div style="border: 2px solid #ef4444; border-radius: 8px; overflow: hidden; display: inline-block;">
            <FocalImage :image="scene" alt="Drag to reframe"
              fit="cover" width="300px" height="300px" pannable draw-focal-point
              v-model:focal-point="focalPoint" disable-loading-effect />
          </div>
        </div>
        <div style="font-family: monospace; font-size: 12px; color: #475569; padding-top: 28px;">
          <p style="margin: 0 0 4px 0; font-weight: 700; color: #475569;">v-model:focal-point</p>
          <p style="margin: 0;">x: {{ focalPoint.x.toFixed(3) }}</p>
          <p style="margin: 0;">y: {{ focalPoint.y.toFixed(3) }}</p>
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        const img = query<HTMLImageElement>(canvasElement, 'img');
        expect(parseFloat(getComputedStyle(img).left)).not.toBeNaN();
      },
      { timeout: 5000 }
    );
    const viewport = query<HTMLElement>(canvasElement, VIEWPORT);
    const img = query<HTMLImageElement>(canvasElement, 'img');
    const leftBefore = getComputedStyle(img).left;

    viewport.dispatchEvent(
      new PointerEvent('pointerdown', { clientX: 150, clientY: 150, bubbles: true })
    );
    viewport.dispatchEvent(
      new PointerEvent('pointermove', { clientX: 190, clientY: 150, bubbles: true })
    );
    viewport.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

    await waitFor(() => expect(getComputedStyle(img).left).not.toBe(leftBefore), { timeout: 3000 });
  },
};

/**
 * `resizable`: own handles on every edge — edges resize one axis, corners
 * ALWAYS keep the proportion, Ctrl + edge keeps it too. No maximum; with
 * `position: absolute` (as here, inside the marked area), north/west grow
 * upwards/leftwards. The ResizeObserver processes the crop again live.
 */
export const Resizable: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      return { focalPoint: { ...SUBJECT_FOCAL_POINT, padding: 0.1 }, scene: sampleScene() };
    },
    template: `
      <div>
        <p style="margin: 0 0 8px 0; color: #555; font-size: 14px;">
          Drag any edge (one axis), a corner (proportional) or Ctrl+edge (proportional)
        </p>
        <div style="position: relative; width: 720px; height: 520px; border: 2px dashed #94a3b8; border-radius: 8px; background: repeating-conic-gradient(#f8fafc 0% 25%, #f1f5f9 0% 50%) 0 0 / 24px 24px;">
          <span style="position: absolute; top: 6px; left: 10px; font-size: 11px; color: #475569; font-family: monospace;">available area</span>
          <FocalImage :image="scene" alt="Drag the edges to resize"
            fit="cover" :width="280" :height="280" :focal-point="focalPoint"
            resizable draw-focal-point disable-loading-effect
            style="position: absolute; left: 220px; top: 120px;" />
        </div>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const container = query<HTMLElement>(canvasElement, ROOT);
    const img = query<HTMLImageElement>(canvasElement, 'img');
    await waitFor(() => expect(parseFloat(getComputedStyle(img).width)).toBeGreaterThan(0), {
      timeout: 5000,
    });
    expect(canvasElement.querySelectorAll(HANDLE)).toHaveLength(8);

    // a flicker watch during the WHOLE interaction
    let flickers = 0;
    const watcher = new MutationObserver(() => {
      if (canvasElement.querySelector(SKELETON)) flickers++;
      if (canvasElement.querySelector('.storytype-focal-image__error')) flickers++;
      if (getComputedStyle(img).visibility === 'hidden') flickers++;
    });
    watcher.observe(canvasElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    const handle = (edge: string) =>
      query<HTMLElement>(canvasElement, `${HANDLE}[data-edge="${edge}"]`);
    const drag = (edge: string, from: [number, number], to: [number, number], ctrl = false) => {
      const el = handle(edge);
      el.dispatchEvent(
        new PointerEvent('pointerdown', { clientX: from[0], clientY: from[1], bubbles: true })
      );
      el.dispatchEvent(
        new PointerEvent('pointermove', {
          clientX: to[0],
          clientY: to[1],
          ctrlKey: ctrl,
          bubbles: true,
        })
      );
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    };
    const size = () => ({
      w: parseFloat(container.style.width),
      h: parseFloat(container.style.height),
    });

    // 1. east edge: only the width grows
    drag('e', [500, 260], [560, 260]);
    await waitFor(() => expect(size().w).toBeCloseTo(340, 0), { timeout: 2000 });

    // 2. north edge UPWARDS: the height grows and the top goes up along (absolute)
    const topBefore = parseFloat(container.style.top);
    drag('n', [360, 120], [360, 70]);
    await waitFor(() => expect(size().h).toBeCloseTo(330, 0), { timeout: 2000 });
    expect(parseFloat(container.style.top)).toBeCloseTo(topBefore - 50, 0);

    // 3. south-east corner: keeps the proportion
    const before = size();
    drag('se', [560, 400], [628, 400]); // dx=+68 leads
    await waitFor(() => expect(size().w / size().h).toBeCloseTo(before.w / before.h, 2), {
      timeout: 2000,
    });

    // 4. Ctrl + west edge: shrinks keeping the proportion
    const beforeCtrl = size();
    drag('w', [220, 260], [280, 260], true); // shrinks 60 with ctrl
    await waitFor(() => expect(size().w / size().h).toBeCloseTo(beforeCtrl.w / beforeCtrl.h, 2), {
      timeout: 2000,
    });
    expect(size().w).toBeLessThan(beforeCtrl.w);

    watcher.disconnect();
    expect(flickers).toBe(0);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Streaming
// ─────────────────────────────────────────────────────────────────────────────

const FRAME_POSITIONS = [
  { nx: 0.3, ny: 0.4 },
  { nx: 0.5, ny: 0.55 },
  { nx: 0.7, ny: 0.65 },
  { nx: 0.5, ny: 0.35 },
];

function createFrames() {
  return FRAME_POSITIONS.map(pos =>
    createSyntheticTestImageFrom({
      ...SYNTHETIC_IMAGE_CONFIG,
      target: { ...SYNTHETIC_IMAGE_CONFIG.target, ...pos },
    })
  );
}

/** Continuous frames through a canvas: the previous one stays until the next (no flicker). */
export const Streaming: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const frames = createFrames();
      const index = ref(0);
      let timer: ReturnType<typeof setInterval>;
      onMounted(() => {
        timer = setInterval(() => {
          index.value = (index.value + 1) % frames.length;
        }, 500);
      });
      onUnmounted(() => clearInterval(timer));
      return { frames, index };
    },
    template: `
      <div>
        <p style="margin: 0 0 8px 0; color: #555; font-size: 14px;">
          Frame {{ index + 1 }} — the ball moves every 500ms, with no skeleton between frames
        </p>
        <FocalImage :image="frames[index]" alt="Streaming" streaming
          width="400px" height="300px" fit="contain" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    await waitFor(
      () => {
        expect(canvasElement.querySelector('canvas')).not.toBeNull();
        expect(canvasElement.querySelector(SKELETON)).toBeNull();
      },
      { timeout: 5000 }
    );
  },
};

/**
 * Streaming + focal point: the focal point follows the ball frame by frame, the
 * way a tracker would follow a moving subject.
 */
export const StreamingWithFocalPoint: Story = {
  render: () => ({
    components: { FocalImage },
    setup() {
      const frames = createFrames();
      const index = ref(0);
      const focalPoint = computed(() => ({
        x: FRAME_POSITIONS[index.value].nx,
        y: FRAME_POSITIONS[index.value].ny,
        radius: 0.2,
        padding: 0.05,
      }));
      let timer: ReturnType<typeof setInterval>;
      onMounted(() => {
        timer = setInterval(() => {
          index.value = (index.value + 1) % frames.length;
        }, 1000);
      });
      onUnmounted(() => clearInterval(timer));
      return { frames, index, focalPoint };
    },
    template: `
      <div>
        <p style="margin: 0 0 8px 0; color: #555; font-size: 14px;">
          The focal point follows the ball at every frame — the crop keeps it framed
        </p>
        <FocalImage :image="frames[index]" alt="Streaming with a focal point" streaming
          width="300px" height="300px" fit="cover" :focal-point="focalPoint" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    // With the focal point on the ball, the centre of the canvas must be the colour of the ball
    await waitFor(
      () => {
        const canvas = query<HTMLCanvasElement>(canvasElement, 'canvas');
        const pixel = sampleCanvasCenter(canvas);
        expect(pixel.a).toBeGreaterThan(0);
        expect(isColorClose(pixel, SYNTHETIC_IMAGE_CONFIG.target.color, 60)).toBe(true);
      },
      { timeout: 5000 }
    );
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// PipelineDebug — a development utility: shows the geometry of useImageCrop
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A development story: it shows the pipeline of `useImageCrop`
 * (focusArea → usableFocusArea → cropRegion → renderTransform) reacting to the
 * Controls in real time, beside the rendered component.
 */
export const PipelineDebug: Story = {
  args: {
    fit: 'cover',
    width: 300,
    height: 300,
    focalPoint: {
      x: SYNTHETIC_IMAGE_CONFIG.target.nx,
      y: SYNTHETIC_IMAGE_CONFIG.target.ny,
      radius: SYNTHETIC_IMAGE_CONFIG.target.radiusNormalized,
      padding: 0.05,
    },
    drawFocalPoint: true,
  },
  render: (args: FocalImageProps) => ({
    components: { FocalImage, DebugPanel },
    setup() {
      const syntheticSrc = createSyntheticTestImage();
      const { width, height } = SYNTHETIC_IMAGE_CONFIG;

      const conversion = computed(() =>
        args.focalPoint ? focalPointToPixels(args.focalPoint, { width, height }) : null
      );

      const debug = useImageCrop({
        image: { x: 0, y: 0, width, height },
        focalPoint: computed(() => conversion.value?.focalPointPx),
        padding: computed(() => conversion.value?.paddingPx),
        canvas: computed(() => ({ width: Number(args.width), height: Number(args.height) })),
        fit: computed(() => args.fit),
        viewportSource: computed(() => args.focalPoint?.viewportSource),
      });

      return { args, syntheticSrc, debug };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start;">
        <div>
          <p style="margin: 0 0 8px 0; font-weight: 600;">Rendered</p>
          <div style="border: 2px solid #94a3b8; border-radius: 8px; overflow: hidden; display: inline-block;">
            <FocalImage :image="syntheticSrc" alt="pipeline-debug" v-bind="args" disable-loading-effect />
          </div>
        </div>
        <DebugPanel :debug="debug" />
      </div>
    `,
  }),
};

/**
 * Responsive — the component at a phone, a tablet and a desktop width, one
 * under the other (§9.6 of the standard). With a fluid width the image follows
 * its container.
 */
export const Responsive: Story = {
  ...responsiveOf(FocalImage),
  args: { ...generateMockData().props, disableLoadingEffect: true },
};
