import type { FocalPoint } from '../../atoms/focal-image/FocalImage.types';
import type {
  EditPermissions,
  FileOrigin,
  ImageEditBarLabels,
} from '../../molecules/image-edit-bar/ImageEditBar.types';
import {
  IMAGE_EDIT_LABELS,
  IMAGE_EDIT_LABELS_PT_BR,
} from '../../molecules/image-edit-bar/ImageEditBar.types';

// ─────────────────────────────────────────────────────────────────────────────
// Filters and layouts — unions derived from the constants (single source)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Non-destructive filters applied through the CSS `filter` of the wrapper of
 * the atom — no pixel is processed again ("original image preserved").
 */
export const IMAGE_FILTERS = ['original', 'grayscale', 'contrast', 'sharpen'] as const;

export type ImageFilter = (typeof IMAGE_FILTERS)[number];

/**
 * Layouts of the viewer, chosen at runtime through the picker of the header
 * (as in a video call) — a flat union of named layouts, with no explosion of
 * booleans:
 * - `focus` (default): the main image, large, with the thumbnails below
 * - `focus-side`: the thumbnails stacked in a column to the right of the main image
 * - `gallery`: no main image — every variant, large, in a grid, each cell
 *   with its own zoom/pan (or a single shared `{focal, zoom}`, opt-in)
 * - `immersive`: the image takes 100% (no padding, no fixed top bar); the
 *   chrome becomes an auto-hide overlay. Full screen reuses that same chrome.
 */
export const LAYOUT_OPTIONS = ['focus', 'focus-side', 'gallery', 'immersive'] as const;

export type ViewerLayout = (typeof LAYOUT_OPTIONS)[number];

/** Idle time (ms) until the overlay chrome (immersive/full screen) hides */
export const OVERLAY_AUTO_HIDE_MS = 2000;

/**
 * How long the "copied" confirmation stays on screen before the button goes
 * back to its normal state. Long enough for the eye to catch it, short enough
 * not to look as if the button got stuck.
 */
export const COPIED_DURATION_MS = 1600;

/**
 * Minimum horizontal displacement (px) for the swipe to navigate in the
 * immersive layout — only at 100% zoom (above that, dragging is panning).
 */
export const SWIPE_MIN_PX = 40;

/**
 * When the image of the collection changes, the old one stays on screen until
 * the new one is DECODED — no skeleton between one and the other. This is the
 * ceiling of that wait: past it, the swap happens anyway and the atom shows
 * the loading.
 */
export const SWAP_MAX_WAIT_MS = 400;

/** Duration of the crossfade between the image that leaves and the one that enters (mirrored in the CSS) */
export const SWAP_TRANSITION_MS = 220;

/**
 * MEASURED width (px, through the ResizeObserver of the organism itself) below
 * which the chrome enters the compact mode (the header wraps into lines).
 * Never a viewport media query: the organism may sit in a narrow panel inside
 * a wide viewport.
 */
export const COMPACT_WIDTH = 480;

// ─────────────────────────────────────────────────────────────────────────────
// Zoom ⇔ focal point — a derivation, with no state running beside it
// ─────────────────────────────────────────────────────────────────────────────

export const ZOOM_MIN = 100;
export const ZOOM_MAX = 500;
export const ZOOM_STEP = 10;

/** Breathing room of the `context` preset (padding of the focal point, on the scale of the radius) */
export const CONTEXT_PADDING = 0.2;

/** Rounds to the step of 10% and clamps to the limits 100–500% */
export function clampZoom(level: number): number {
  const onStep = Math.round(level / ZOOM_STEP) * ZOOM_STEP;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, onStep));
}

/**
 * Zoom level N% ⇔ `radius = 0.5 / (N/100)`.
 * 100% = the whole image (the organism uses `fit: contain` with no focal
 * point); 500% = a window of 1/5 of the shorter side. The zoom is a DERIVATION
 * of the focal point — there is never a transform/scale running beside it.
 */
export function zoomToRadius(level: number): number {
  return 0.5 / (level / 100);
}

/** The inverse: effective radius (radius + padding) → a valid zoom level */
export function radiusToZoom(radius: number): number {
  return clampZoom(50 / radius);
}

// ─────────────────────────────────────────────────────────────────────────────
// Variants — data, declared by whoever uses the component
// ─────────────────────────────────────────────────────────────────────────────

/** How a variant frames the image. */
export const VARIANT_FRAMINGS = ['whole', 'focus'] as const;

export type VariantFraming = (typeof VARIANT_FRAMINGS)[number];

/**
 * One variant of the image: a preset of framing and filter over the SAME
 * `src`, rendered by the `FocalImage` atom itself — never a second image,
 * never a re-encode.
 */
export interface ImageVariant {
  /** Stable id: the v-model:variant value and the key of its label. */
  id: string;
  /** Shown under the thumbnail and in the alt. Falls back to labels.variants[id], then to the id. */
  label?: string;
  /** 'whole': the entire image. 'focus': framed on the image's focalPoint. */
  framing: VariantFraming;
  /** Extra breathing room around the focal point, for 'focus' (same scale as FocalPoint.padding). */
  padding?: number;
  /** A CSS filter applied on this variant. Default 'original'. */
  filter?: ImageFilter;
}

/**
 * The variants of a viewer that declares none: the whole image, the focal
 * point with breathing room, the focal point tight, and the focal point tight
 * under high contrast.
 */
/** The variants of a viewer that turned them off (`variants: false`): the whole picture only. */
export const NO_VARIANTS: readonly ImageVariant[] = [{ id: 'original', framing: 'whole' }];

export const DEFAULT_VARIANTS: readonly ImageVariant[] = [
  { id: 'original', framing: 'whole' },
  { id: 'context', framing: 'focus', padding: CONTEXT_PADDING },
  { id: 'detail', framing: 'focus' },
  { id: 'contrast', framing: 'focus', filter: 'contrast' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Contract of the component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * One image of the collection shown by the organism.
 *
 * The VARIANTS remain presets of focal point over the SAME `src` — never a
 * second image, never a re-encode. The multiplicity here is BETWEEN images:
 * distinct pictures of one same item (several angles of one subject, the
 * frames of one capture).
 */
export interface ViewerImage {
  /** Stable key (the id of the file) — the `:key` and the anchor of the camera state */
  id: string;

  /** URL of the image in full size. Absent while it is still loading. */
  src?: string;

  /** URL optimised for the strip of thumbnails; absent, the `src` is used. */
  thumbnail?: string;

  /**
   * The focus of THIS image (the box of the detected subject, for instance).
   * Without it, the variants framed on the focus have nothing to lean on and
   * show the whole image — a variant with a filter still counts, because a
   * filter does not depend on a crop.
   */
  focalPoint?: FocalPoint;

  /** Highlight chip while this is the selected image (for instance what was read in it) */
  label?: string;

  /** Caption under the thumbnail in the strip of images */
  caption?: string;

  /** Loading under way — the strip and the area show the state, not a blank */
  loading?: boolean;

  /** Loading failed — the same */
  error?: boolean;
}

/**
 * ImageVariantsViewer — an image viewer for visual validation: zoom derived
 * from a focal point, variants of one same picture, layouts, non-destructive
 * filters, a collection of images and, opt-in, the edit actions.
 */
export interface ImageVariantsViewerType {
  props: ImageVariantsViewerProps;
  models: ImageVariantsViewerModels;
  emits: ImageVariantsViewerEmits;
}

/**
 * Props of the ImageVariantsViewer organism.
 *
 * It receives the list of images + the focal point of each one; every variant
 * is the SAME src of the selected image, rendered by the `FocalImage` atom
 * with a preset of focal point.
 */
export interface ImageVariantsViewerProps {
  /**
   * The images of the item, in display order (1..N). With a single one, the
   * strip of images is not rendered and the component is the plain viewer.
   */
  images: ViewerImage[];

  /**
   * Index of the selected image — the pair of `v-model:index`. Out of range,
   * it clamps to the nearest end (the list may shrink at runtime).
   * @default 0
   */
  index?: number;

  /**
   * Identification chip of the record (for instance "Lot 42"). Opt-in, and
   * used as the fallback of the `label` of the selected image.
   */
  label?: string;

  /**
   * Neutral chips in the header (for instance "Taken with a phone") — context
   * of origin, not identification.
   */
  tags?: string[];

  /**
   * Title of the header. Opt-in (no visual default): absent, the header shows
   * only the controls; also used as the `alt` of the main image when present
   * (accessible fallback: `labels.imageAlt`).
   */
  title?: string;

  /**
   * Initial layout — the pair of `v-model:layout` (`update:layout`). Keeping
   * the preference is up to whoever uses the component, through the v-model.
   * @default 'focus'
   */
  layout?: ViewerLayout;

  /**
   * The variants of the image, in display order. Each one is a preset of
   * framing and filter over the same `src`. With a single one, the strip of
   * variants is not rendered and the gallery layout is not offered. An empty
   * list counts as absent. `false` turns the variants off: only the whole
   * picture (`NO_VARIANTS`), for a viewer that shows a collection and needs no
   * presets of each picture.
   * @default DEFAULT_VARIANTS
   */
  variants?: readonly ImageVariant[] | false;

  /**
   * Initial variant, by its id — the pair of `v-model:variant`. An id that is
   * not in `variants` falls back to the first variant.
   * @default the first variant
   */
  variant?: string;

  /**
   * Initial filter — the pair of `v-model:filter`.
   * @default 'original'
   */
  filter?: ImageFilter;

  /**
   * Initial zoom in % — the pair of `v-model:zoom`. Always derived from
   * `focalPoint.radius`, never a transform running beside it.
   * @default 100
   */
  zoom?: number;

  /**
   * Height of the component (any CSS length: `640px`, `70vh`, `100%`).
   * Without it, the window takes the proportion of the image and the component
   * FLOWS — right in a form. With it, the component fits where it was told to
   * and the height is the SAME in every layout: the image goes in `contain`
   * into whatever is left after header and footer, the gallery becomes a grid
   * that fills the body and the immersive layout stops pinning the last
   * measured height.
   */
  height?: string;

  /**
   * Each picture of the collection has its OWN camera (variant, zoom and pan),
   * remembered when coming back to it. A picture not visited yet opens on the
   * first variant, at 100% — unless this is `true`: then it inherits the
   * current variant, with the preset computed on ITS focal point (useful when
   * screening in series: the same variant on all of them without clicking
   * again). The filter is a treatment of the screen and holds for all of them.
   * @default false
   */
  inheritVariant?: boolean;

  /**
   * In the gallery, by default each cell has its own zoom/pan. With `true`,
   * every variant shares a single `{ focal, zoom }`: moving one moves all —
   * to compare the SAME framing under each treatment.
   * @default false
   */
  syncedGallery?: boolean;

  /**
   * Texts of the interface. A shallow merge over the English defaults
   * (`IMAGE_VIEWER_LABELS`), so one replaces only what is needed. The
   * component does NOT depend on i18n — whoever uses it translates.
   */
  labels?: ImageVariantsViewerPartialLabels;

  /**
   * Turns the edit actions on: upload (picker, drop, paste), choose existing,
   * remove and reorder. The component only EMITS the intention — saving,
   * uploading the file or opening a library is up to whoever uses it.
   * @default false
   */
  editable?: boolean;

  /**
   * Wins over `editable`: no edit button, no dropping nor pasting. For whoever
   * receives "disabled" from outside (a locked form).
   * @default false
   */
  readonly?: boolean;

  /** What the person may do while editing. @default all of them */
  editPermissions?: Partial<EditPermissions>;

  /**
   * A collection of several images. With `false` it is a field of a single
   * image: upload becomes "replace", at most one file arrives and there is no
   * reordering.
   * @default true
   */
  multiple?: boolean;

  /** Types accepted on upload (the `accept` attribute). @default 'image/*' */
  accept?: string;
}

/**
 * Events emitted by the component.
 *
 * The `update:*` pairs exist for whoever uses the component to RESTORE the
 * state (v-model); the events with no prefix remain as a notification.
 */
export interface ImageVariantsViewerEmits {
  /** The zoom level changed (100–500, steps of 10) */
  (event: 'zoom', level: number): void;
  /** A variant was selected (thumbnails, arrows, swipe); its id */
  (event: 'variant', variant: string): void;
  /** A filter was selected in the bottom bar */
  (event: 'filter', filter: ImageFilter): void;
  /** Entered/left full screen (Fullscreen API) */
  (event: 'fullscreen', active: boolean): void;
  /**
   * The image was copied to the clipboard; the id of which one. The component
   * already gives the visual feedback on its own; this is for whoever wants
   * to do more (its own notification, an audit trail).
   */
  (event: 'copied', imageId: string): void;
  /** Copying failed — the component shows the error, whoever uses it decides whether to record it */
  (event: 'copy-error', error: unknown): void;
  /** The layout was changed through the picker — the pair of `v-model:layout` */
  (event: 'update:layout', layout: ViewerLayout): void;
  /** The pair of `v-model:variant` */
  (event: 'update:variant', variant: string): void;
  /** The pair of `v-model:filter` */
  (event: 'update:filter', filter: ImageFilter): void;
  /** The pair of `v-model:zoom` */
  (event: 'update:zoom', zoom: number): void;
  /** The selected image changed (strip, arrows, keyboard) */
  (event: 'image', index: number): void;
  /** The pair of `v-model:index` */
  (event: 'update:index', index: number): void;
  /** Files to upload, already filtered by `accept` (a single one without `multiple`) */
  (event: 'upload-files', files: File[], origin: FileOrigin): void;
  /** A request for whoever uses the component to open its own file library */
  (event: 'choose-existing'): void;
  /** An image taken out of the record, ALREADY confirmed by the person */
  (event: 'remove', imageId: string): void;
  /** The new order of the images, by their ids */
  (event: 'reorder', ids: string[]): void;
}

/** Models (v-model bindings) of the ImageVariantsViewer component */
export interface ImageVariantsViewerModels {
  /** `v-model:layout` — changed at runtime through the picker of the header */
  layout?: ViewerLayout;
  /** `v-model:variant` — the id, changed through the thumbnails/arrows/swipe */
  variant?: string;
  /** `v-model:filter` — changed through the bottom bar */
  filter?: ImageFilter;
  /** `v-model:zoom` — derived from the focal point (wheel, double click, variant) */
  zoom?: number;
  /** `v-model:index` — the image selected in the strip */
  index?: number;
}

/** Slots of the component: none. */
export interface ImageVariantsViewerSlots {}

/**
 * Texts of the interface, for whoever uses the component to translate from
 * outside: i18n stays OUT of the component — whoever uses it knows the
 * language of the person.
 */
export interface ImageVariantsViewerLabels {
  restore: string;
  restoreTitle: string;
  fullscreen: string;
  /** The action of copying the image to the clipboard */
  copy: string;
  /** Short-lived confirmation after copying */
  copied: string;
  copyError: string;
  layoutGroup: string;
  /** Prefix of the aria-label of each layout, e.g. "Layout" + " " + "Gallery" */
  layoutPrefix: string;
  /** Prefix of the alt of each variant thumbnail, e.g. "Variant" + " " + "Detail" */
  variantPrefix: string;
  previousVariant: string;
  nextVariant: string;
  /** Label of the strip of images, in upper case through the CSS */
  imagesStrip: string;
  /** Label of the strip of variants, in upper case through the CSS */
  variantsStrip: string;
  /** Prefix of the alt of each image, e.g. "Image" + " " + "2" */
  imagePrefix: string;
  previousImage: string;
  nextImage: string;
  /** Counter of the header and of the strips (1-based) */
  counter: (index: number, total: number) => string;
  noImage: string;
  loadingImage: string;
  imageError: string;
  imageAlt: string;
  imagePreserved: string;
  /** Label of each variant, by its id; a variant's own `label` wins over it */
  variants: Record<string, string>;
  filters: Record<ImageFilter, string>;
  layouts: Record<ViewerLayout, string>;
  /** Texts of the edit actions */
  editing: ImageEditBarLabels;
  /** Keyboard hint of the reorderable strip (read by a screen reader) */
  reorderHint: string;
}

/** Partial replacement: the label maps take loose keys too. */
export type ImageVariantsViewerPartialLabels = {
  [K in keyof ImageVariantsViewerLabels]?: K extends 'editing'
    ? Partial<ImageEditBarLabels>
    : ImageVariantsViewerLabels[K] extends Record<string, string>
      ? Partial<ImageVariantsViewerLabels[K]>
      : ImageVariantsViewerLabels[K];
};

/** Default texts (English) — the component works without receiving `labels`. */
export const IMAGE_VIEWER_LABELS: ImageVariantsViewerLabels = {
  restore: 'Restore',
  restoreTitle: 'Back to 100% and recentre on the focal point',
  fullscreen: 'Full screen',
  copy: 'Copy image',
  copied: 'Image copied',
  copyError: 'Could not copy',
  layoutGroup: 'Viewer layout',
  layoutPrefix: 'Layout',
  variantPrefix: 'Variant',
  previousVariant: 'Previous variant',
  nextVariant: 'Next variant',
  imagesStrip: 'Images',
  variantsStrip: 'Variants of this image',
  imagePrefix: 'Image',
  previousImage: 'Previous image',
  nextImage: 'Next image',
  counter: (index: number, total: number) => `${index} of ${total}`,
  noImage: 'No image',
  loadingImage: 'Loading image…',
  imageError: 'Could not load the image',
  imageAlt: 'Image',
  imagePreserved: 'Original image preserved',
  variants: {
    original: 'Original',
    context: 'Context',
    detail: 'Detail',
    contrast: 'High contrast',
  },
  filters: {
    original: 'Original',
    grayscale: 'Grayscale',
    contrast: 'Contrast',
    sharpen: 'Sharpen',
  },
  layouts: {
    focus: 'Focus',
    'focus-side': 'Focus side',
    gallery: 'Gallery',
    immersive: 'Immersive',
  },
  editing: IMAGE_EDIT_LABELS,
  reorderHint: 'Alt + arrow changes the position; dragging does too.',
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const IMAGE_VIEWER_LABELS_PT_BR: ImageVariantsViewerLabels = {
  restore: 'Restaurar',
  restoreTitle: 'Voltar a 100% e recentralizar no ponto focal',
  fullscreen: 'Tela cheia',
  copy: 'Copiar imagem',
  copied: 'Imagem copiada',
  copyError: 'Não foi possível copiar',
  layoutGroup: 'Layout do visualizador',
  layoutPrefix: 'Layout',
  variantPrefix: 'Variação',
  previousVariant: 'Variação anterior',
  nextVariant: 'Próxima variação',
  imagesStrip: 'Imagens',
  variantsStrip: 'Variações desta imagem',
  imagePrefix: 'Imagem',
  previousImage: 'Imagem anterior',
  nextImage: 'Próxima imagem',
  counter: (index: number, total: number) => `${index} de ${total}`,
  noImage: 'Sem imagem',
  loadingImage: 'Carregando imagem…',
  imageError: 'Não foi possível carregar a imagem',
  imageAlt: 'Imagem do registro',
  imagePreserved: 'Imagem original preservada',
  variants: {
    original: 'Original',
    context: 'Contexto',
    detail: 'Detalhe',
    contrast: 'Alto contraste',
  },
  filters: {
    original: 'Original',
    grayscale: 'Cinza',
    contrast: 'Contraste',
    sharpen: 'Nitidez',
  },
  layouts: {
    focus: 'Foco',
    'focus-side': 'Foco lateral',
    gallery: 'Galeria',
    immersive: 'Imersivo',
  },
  editing: IMAGE_EDIT_LABELS_PT_BR,
  reorderHint: 'Alt + seta muda a posição; arrastar também.',
};

/** A shallow merge per group: a partial replacement does not knock the other labels down. */
export function mergeLabels(partial?: ImageVariantsViewerPartialLabels): ImageVariantsViewerLabels {
  if (!partial) return IMAGE_VIEWER_LABELS;

  return {
    ...IMAGE_VIEWER_LABELS,
    ...partial,
    variants: { ...IMAGE_VIEWER_LABELS.variants, ...definedOnly(partial.variants) },
    filters: { ...IMAGE_VIEWER_LABELS.filters, ...partial.filters },
    layouts: { ...IMAGE_VIEWER_LABELS.layouts, ...partial.layouts },
    editing: { ...IMAGE_VIEWER_LABELS.editing, ...partial.editing },
  };
}

/** Drops the keys left `undefined`, so a loose map stays a map of texts. */
function definedOnly(map?: Partial<Record<string, string>>): Record<string, string> {
  const texts: Record<string, string> = {};
  for (const [key, text] of Object.entries(map ?? {})) {
    if (text !== undefined) texts[key] = text;
  }
  return texts;
}
