import type { Dimensions, Fit, FocalPointPx } from '../../../utils/image-crop';

// Dimensions, fit and viewport source belong to the crop pipeline; they are
// handed on here so the contract of the component reads from one place.
export type { Dimensions, Fit, ViewportSource } from '../../../utils/image-crop';
export { FIT_OPTIONS, VIEWPORT_SOURCES } from '../../../utils/image-crop';

// ─────────────────────────────────────────────────────────────────────────────
// Focal point — public API, normalised 0–1 coordinates
// ─────────────────────────────────────────────────────────────────────────────

interface FocalPointBase {
  /** Horizontal position of the focal point (0 = left, 1 = right) */
  x: number;

  /** Vertical position of the focal point (0 = top, 1 = bottom) */
  y: number;

  /**
   * Radius of the area that must always be visible in the crop (0–1, relative
   * to `min(width, height)` of the original image).
   * @default 0.1
   */
  radius?: number;

  /**
   * Extra room around the radius (0–1, same scale as the radius).
   * @default 0
   */
  padding?: number;
}

/**
 * The point of interest of the image, which the crop must preserve.
 *
 * A discriminated union: `background` can only be written with an explicit
 * `viewportSource: 'intended'` — with 'available' there is never a region
 * outside the image to paint.
 */
export type FocalPoint = FocalPointBase &
  (
    | { viewportSource?: 'available' }
    | {
        viewportSource: 'intended';
        /**
         * Fill colour of the parts of the focus area that fall outside the
         * image. Any valid CSS colour string.
         * @default 'transparent'
         */
        background?: string;
      }
  );

export const FOCAL_POINT_DEFAULTS = {
  radius: 0.1,
  padding: 0,
} as const satisfies Pick<FocalPointBase, 'radius' | 'padding'>;

/** Default duration (ms) of the camera transition when `smoothTransition: true` */
export const SMOOTH_TRANSITION_MS = 300;

// ─────────────────────────────────────────────────────────────────────────────
// Unit boundary — normalised (public API) → pixels (crop pipeline)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts the normalised focal point (0–1) to pixels of the original image.
 * This is the ONLY unit boundary between the public API and the crop pipeline.
 */
export function focalPointToPixels(
  focalPoint: FocalPoint,
  image: Dimensions
): { focalPointPx: FocalPointPx; paddingPx: number } {
  const shorterSide = Math.min(image.width, image.height);
  const radius = focalPoint.radius ?? FOCAL_POINT_DEFAULTS.radius;
  const padding = focalPoint.padding ?? FOCAL_POINT_DEFAULTS.padding;

  return {
    focalPointPx: {
      x: focalPoint.x * image.width,
      y: focalPoint.y * image.height,
      radius: radius * shorterSide,
    },
    paddingPx: padding * shorterSide,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Contract of the component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * FocalImage — an image that knows what matters in it: loading and error
 * states, a crop that keeps a focal point in view, and a streaming mode that
 * holds the last frame until the next one.
 */
export interface FocalImageType {
  models: FocalImageModels;
  props: FocalImageProps;
  emits: FocalImageEmits;
}

/** Models (v-model bindings) of the component */
export interface FocalImageModels {
  /** `v-model:focal-point` — edited by dragging when `pannable` */
  focalPoint?: FocalPoint;
}

/** Props of the component */
export interface FocalImageProps {
  /** URL or path of the image */
  image: string;

  /** Alternative text, for accessibility */
  alt?: string;

  /** Width of the container (e.g. 300, '300px', '100%') */
  width?: string | number;

  /** Height of the container (e.g. 200, '200px', 'auto') */
  height?: string | number;

  /** How the image fits the container */
  fit?: Fit;

  /** Focal point for dynamic cropping (normalised 0–1 coordinates) */
  focalPoint?: FocalPoint;

  /**
   * Declares that the changes of `image` are continuous frames (e.g. a
   * camera): it renders through a canvas that holds the last frame until the
   * next one — no flicker and no skeleton between frames. Orthogonal to
   * `focalPoint`.
   * @default false
   */
  streaming?: boolean;

  /**
   * Puts the loading off until the image comes near the viewport (the native
   * `loading="lazy"`). Opt-in: lazy never loads inside hidden containers (e.g.
   * test runners), so the default is eager.
   * @default false
   */
  lazy?: boolean;

  /**
   * Dragging the image EDITS the focal point (the pair of
   * `v-model:focal-point`): the component inverts the transform of the crop
   * and emits `update:focalPoint` — the parent owns the state, there is never
   * an internal offset running beside it. Without a `focalPoint`, the drag
   * starts from the implicit centre (only with `fit: cover`, the one fit that,
   * with no focal point, has content outside the window).
   * @default false
   */
  pannable?: boolean;

  /**
   * Lets the user resize by dragging any edge (own handles on the 4 edges + 4
   * corners): edges resize one axis; corners ALWAYS keep the proportion; Ctrl +
   * edge keeps it too. No maximum size (it grows without limit; limits come
   * from the CSS of the parent) and a minimum of 48px. With
   * `position: absolute`, north/west grow upwards/leftwards (the position
   * compensates). The new size is measured by a ResizeObserver and the crop is
   * processed again live — the measured size wins over the declared one.
   * @default false
   */
  resizable?: boolean;

  /**
   * Camera transition (opt-in): applies a CSS `transition` to
   * width/height/left/top of the `<img>` on the static path with a focal
   * point — the window "travels" over the SAME picture from one framing to
   * the next. `true` = 300ms (`SMOOTH_TRANSITION_MS`); a number = the duration
   * in ms. Suspended while a pan (`pannable`) or a resize (`resizable`) is
   * under way: a drag has to be 1:1, with no rubber band. There is no
   * animation state running beside it — it is only CSS over the same style
   * derived from the crop pipeline, so the picture is never encoded again and
   * the focal point stays the single source of the framing.
   * @default false
   */
  smoothTransition?: boolean | number;

  /** Minimum time to show the loading effect (ms) */
  minimalLoadingDisplayEffect?: number;

  /** Turns the loading effect off */
  disableLoadingEffect?: boolean;

  /** Draws a visual marker of the focal point (debug) */
  drawFocalPoint?: boolean;
}

/** Events emitted by the component */
export interface FocalImageEmits {
  /** The image loaded */
  (event: 'load'): void;
  /** The image failed to load */
  (event: 'error', error: Event): void;
  /** Focal point edited by dragging (`pannable`) — the pair of `v-model:focal-point` */
  (event: 'update:focalPoint', focalPoint: FocalPoint): void;
}

/** Slots of the component */
export interface FocalImageSlots {
  /** Content before the image */
  pre?: () => unknown;
  /** Custom loading state */
  loading?: () => unknown;
  /** Custom error state */
  error?: () => unknown;
  /** Content after the image */
  post?: () => unknown;
}

// Type guards
export function isFocalPoint(obj: unknown): obj is FocalPoint {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof (obj as FocalPointBase).x === 'number' &&
    typeof (obj as FocalPointBase).y === 'number'
  );
}
