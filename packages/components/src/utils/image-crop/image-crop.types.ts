// ─────────────────────────────────────────────────────────────────────────────
// Geometric primitives
// ─────────────────────────────────────────────────────────────────────────────

export interface Point {
  x: number;
  y: number;
}

/** Dimensions of an element, in pixels */
export interface Dimensions {
  width: number;
  height: number;
}

export interface Rect extends Point, Dimensions {}

// ─────────────────────────────────────────────────────────────────────────────
// Domain
// ─────────────────────────────────────────────────────────────────────────────

export interface FocalPointPx extends Point {
  /** Radius, in pixels, around the focal point */
  radius?: number;
}

export interface ImageBounds extends Rect {}

export type Canvas = Dimensions;

// Fit and viewport source — unions derived from the constants (single source)

export const FIT_OPTIONS = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const;

/**
 * Fit modes (the equivalents of CSS `object-fit`)
 * - cover: the image covers the whole container (may crop)
 * - contain: the whole image is visible inside the container (may leave room)
 * - fill: the image is distorted to fill the container exactly
 * - none: the image at its original size
 * - scale-down: like 'none' or 'contain', whichever gives the smaller image
 */
export type Fit = (typeof FIT_OPTIONS)[number];

export const VIEWPORT_SOURCES = ['intended', 'available'] as const;

/**
 * Which area is the viewport reference for the scale and position of the crop.
 *
 * - `intended`  → uses the focus area (the spatial intent of focal point +
 *                 radius + padding is honoured even when it goes past the
 *                 image; what falls outside becomes background fill)
 * - `available` → uses the usable focus area (works with real pixels only;
 *                 never produces background fill)
 *
 * Default per fit when omitted: cover → 'available', the others → 'intended'.
 */
export type ViewportSource = (typeof VIEWPORT_SOURCES)[number];

// ─────────────────────────────────────────────────────────────────────────────
// Input
// ─────────────────────────────────────────────────────────────────────────────

export interface ProcessImageInput {
  /** Bounds of the original image — usually { x:0, y:0, width, height } */
  image: ImageBounds;

  /** Focal point, with its radius */
  focalPoint: FocalPointPx;

  /** Extra pixels around the focal point */
  padding: number;

  /** Final display area */
  canvas: Canvas;

  /** Display mode */
  fit: Fit;

  /**
   * Viewport reference.
   * Default per fit when omitted:
   *   cover      → 'available'
   *   contain    → 'intended'
   *   fill       → 'intended'
   *   none       → 'intended'
   *   scale-down → 'intended'
   */
  viewportSource?: ViewportSource;

  /**
   * Fill colour used when `viewportSource = 'intended'` produces regions
   * outside the image. Any valid CSS colour string.
   * @default 'transparent'
   */
  background?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Render transform
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Describes how the crop region is mapped onto the canvas.
 *
 * For every fit but `fill`, `scale === scaleX === scaleY`.
 * For `fill`, `scaleX` and `scaleY` may differ (intended distortion).
 */
export interface RenderTransform {
  /** Uniform scale (for `fill`, the larger of the two axes) */
  scale: number;

  /** Horizontal scale (always defined) */
  scaleX: number;

  /** Vertical scale (always defined) */
  scaleY: number;

  /** Horizontal offset that centres the crop on the canvas */
  offsetX: number;

  /** Vertical offset that centres the crop on the canvas */
  offsetY: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Output
// ─────────────────────────────────────────────────────────────────────────────

export interface ProcessImageResult {
  /** Bounding box around the focal point + padding (may leave the image bounds) */
  focusArea: Rect;

  /** Intersection of the focus area with the image bounds (always inside the image) */
  usableFocusArea: Rect;

  /**
   * Rectangle cropped from the original image.
   * Invariant: it always contains the usable focus area.
   */
  cropRegion: Rect;

  /** How the crop region is scaled and positioned on the canvas */
  renderTransform: RenderTransform;

  /**
   * The viewport source actually used, after the default per fit is applied.
   * The rendering layer reads it to know whether to draw the background fill.
   */
  viewportSource: ViewportSource;

  /** Background colour to use when viewportSource === 'intended' */
  background: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal parameters (passed between the functions of the pipeline)
// ─────────────────────────────────────────────────────────────────────────────

export interface ComputeCropRegionParams {
  fit: Fit;
  viewportSource: ViewportSource;
  focusArea: Rect;
  usableFocusArea: Rect;
  canvas: Canvas;
  image: ImageBounds;
}

export interface ComputeRenderTransformParams {
  fit: Fit;
  cropRegion: Rect;
  canvas: Canvas;
}
