import type { MaybeRefOrGetter } from 'vue';
import type {
  Canvas,
  Fit,
  FocalPointPx,
  ImageBounds,
  ProcessImageResult,
  ViewportSource,
} from '../../utils/image-crop';

// ─────────────────────────────────────────────────────────────────────────────
// Reactive input
//
// Every field takes either a plain value or a Ref/ComputedRef/getter, so it
// binds straight to props, reactive stores and template refs.
// ─────────────────────────────────────────────────────────────────────────────

export interface UseImageCropOptions {
  /** Bounds of the original image */
  image?: MaybeRefOrGetter<ImageBounds | undefined>;

  /** Focal point, with its radius */
  focalPoint?: MaybeRefOrGetter<FocalPointPx | undefined>;

  /** Extra pixels around the focal point */
  padding?: MaybeRefOrGetter<number | undefined>;

  /** Final display area */
  canvas?: MaybeRefOrGetter<Canvas | undefined>;

  /** Display mode */
  fit?: MaybeRefOrGetter<Fit | undefined>;

  /**
   * Viewport reference.
   * When omitted, the default per fit of the crop pipeline applies.
   */
  viewportSource?: MaybeRefOrGetter<ViewportSource | undefined>;

  /**
   * Fill colour for the regions outside the image.
   * Any valid CSS colour string.
   * @default 'transparent'
   */
  background?: MaybeRefOrGetter<string | undefined>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Reactive output
//
// Every field is a getter over a computed — derived again whenever any input
// changes.
// ─────────────────────────────────────────────────────────────────────────────

export interface UseImageCropReturn {
  /**
   * The complete result of the processing.
   * `null` while the required inputs are not available.
   */
  result: Readonly<ProcessImageResult> | null;

  /** Bounding box of the spatial intent (may leave the image bounds) */
  focusArea: ProcessImageResult['focusArea'] | null;

  /** The real pixels available (always inside the image) */
  usableFocusArea: ProcessImageResult['usableFocusArea'] | null;

  /** Rectangle to crop from the original image */
  cropRegion: ProcessImageResult['cropRegion'] | null;

  /** Scale and position transform for rendering on the canvas */
  renderTransform: ProcessImageResult['renderTransform'] | null;

  /** The viewport source actually used (after the default per fit is applied) */
  viewportSource: ProcessImageResult['viewportSource'] | null;

  /** The effective background colour */
  background: ProcessImageResult['background'] | null;

  /** False while any required input is null/undefined */
  isReady: boolean;
}
