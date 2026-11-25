/*
 * Adapted from flipbook-vue 1.0.0-beta.4 (https://github.com/ts1/flipbook-vue),
 * MIT, © 2019-2023 Takeshi Sone; see
 * ../../components/molecules/flip-book/LICENSE-FLIPBOOK-VUE.md.
 */

/** How many pages the book shows open: one, or two across the spine. */
export type PagesOnScreen = 1 | 2;

/**
 * Where the spine is: on the side (the leaf turns to the left, as in a book)
 * or at the top (it turns upwards, as on a notepad or a wall calendar).
 */
export type Binding = 'side' | 'top';

/** A width and a height, in px. */
export interface Size {
  readonly width: number;
  readonly height: number;
}

/**
 * A drag split in two: along the flip (negative towards the next page) and
 * across it (the other axis, which scrolls the page instead of turning it).
 */
export interface DragInFlipSpace {
  readonly along: number;
  readonly across: number;
}

/** How the book opens: how many pages at a time, and whether the first is a cover. */
export interface PaginationOptions {
  readonly open: PagesOnScreen;
  /** The first page opens alone, on the right (only counts with two open). */
  readonly cover: boolean;
}

/**
 * A 4×4 3D transform matrix: 16 numbers, column by column, in the order the
 * CSS `matrix3d()` takes them.
 */
export type Matrix4x4 = readonly number[];

/**
 * Which way the leaf turns: forward (to the next page; the user drags to the
 * left) or backward (back to the previous one).
 */
export type FlipDirection = 'forward' | 'backward';

/**
 * The face of the turning leaf. With two pages open, the front is the page
 * leaving and the back is the one arriving on the other side; with one, the
 * back is plain.
 */
export type LeafFace = 'front' | 'back';

/** What drawing a flip needs to know, in px and degrees. */
export interface FlipParameters {
  readonly direction: FlipDirection;
  /** From 0 (the leaf lying where it started) to 1 (the leaf turned). */
  readonly progress: number;
  /** One page open, or two, with the spine in the middle of the view. */
  readonly pagesOnScreen: PagesOnScreen;
  /** The width of the drawn area; the spine and the vanishing point sit in its middle. */
  readonly viewWidth: number;
  readonly pageWidth: number;
  readonly pageHeight: number;
  /** Where the page starts inside the drawn area. */
  readonly marginX: number;
  readonly marginY: number;
  /** How many vertical strips split the leaf along the curve. */
  readonly strips: number;
  /** The perspective distance. */
  readonly perspective: number;
  /** Ambient light (0 to 1): how much the leaf darkens as it turns. */
  readonly ambient: number;
  /** Gloss (0 to 1): the highlight on the curved leaf. */
  readonly gloss: number;
  /** The images of the leaf's faces; null leaves the face plain. */
  readonly frontImage: string | null;
  readonly backImage: string | null;
}

/** A vertical strip of the turning leaf, ready to become a style. */
export interface LeafStrip {
  /** Unique among the strips of both faces (the `v-for` key). */
  readonly key: string;
  /** The `background-image` with the page image; null on a plain face. */
  readonly background: string | null;
  /** The shadow and gloss gradients; empty when there is no light to draw. */
  readonly lighting: string;
  /** The `background-position` that shows, on the strip, its piece of the page. */
  readonly backgroundPosition: string;
  /** The `transform`, as `matrix3d(...)`. */
  readonly transform: string;
  /** The `z-index`: the strip nearest the viewer sits on top. */
  readonly z: number;
  /** Where the strip starts and ends horizontally, already in perspective, in px. */
  readonly minX: number;
  readonly maxX: number;
}

/** From where to where, horizontally, a set of strips takes up the view. */
export interface HorizontalExtent {
  readonly min: number;
  readonly max: number;
}
