/*
 * Adapted from flipbook-vue 1.0.0-beta.4 (https://github.com/ts1/flipbook-vue),
 * MIT, © 2019-2023 Takeshi Sone; see LICENSE-FLIPBOOK-VUE.md.
 */
import type { Binding } from '../../../utils/page-flip';

/**
 * FlipBook — a book open on one page or on two, across the spine, whose leaf
 * turns in 3D, curling in strips with light and shadow. The open page comes
 * from the caller (the `page` prop); dragging or swiping turns the leaf and
 * says so (`flip`). Going to a distant page, the leaves pass one by one until
 * it. The drawing is decorative for screen readers: the caller provides the
 * text.
 */
export interface FlipBookType {
  models: FlipBookModels;
  props: FlipBookProps;
  emits: FlipBookEmits;
}

export interface FlipBookModels {}

/**
 * How many pages are open: one, two, or `auto` (two when the container is at
 * least `twoPageMinWidth` px wide).
 */
export type FlipBookOpenPages = 1 | 2 | 'auto';

/**
 * Where the spine is: `side` (a book: the leaf turns to the left) or `top` (a
 * notepad or a wall calendar: the leaf turns upwards).
 */
export type FlipBookBinding = Binding;

export interface FlipBookProps {
  /** The pages, as image URLs (SVG data URLs work), all with the same aspect ratio. */
  pages: readonly string[];
  /**
   * The (zero-based) index of the open page. Controlled by the caller. With two
   * open, the book shows the pair that contains it.
   */
  page: number;
  /** Duration of the flip, in ms. Default 900. With 0, nothing animates: the book jumps straight there. */
  durationMs?: number;
  /**
   * To a distant page, the leaves pass one by one: the whole passage takes at
   * most this long, in ms, and each leaf its share (never more than
   * `durationMs`). Default 1800.
   */
  maxPassageMs?: number;
  /** How many vertical strips split the page along the curve. Default 10. */
  strips?: number;
  /** Perspective distance, in px. Default 2400. */
  perspective?: number;
  /** Ambient light (0 to 1) and gloss (0 to 1). Defaults 0.4 and 0.6, as in the original. */
  ambient?: number;
  gloss?: number;
  /**
   * Where the spine is. Default `side`. With `top`, the pages stack one above
   * the other, the leaf turns upwards and the vertical drag turns it (the
   * horizontal one scrolls the page).
   */
  binding?: FlipBookBinding;
  /**
   * How many pages open: 1, 2, or `auto`. Default `auto`. With the spine at the
   * top, `auto` opens one page: the height of the book follows from its width,
   * so there is no room to measure for a second one.
   */
  openPages?: FlipBookOpenPages;
  /** Minimum container width to open on two pages in `auto`. Default 640. */
  twoPageMinWidth?: number;
  /**
   * The first page opens alone, as a cover: on the right, or at the bottom
   * with the spine at the top (the original's `pages[0] === null`). Default
   * true.
   */
  cover?: boolean;
}

/**
 * `flip`: the user turned the leaf (dragging or swiping). The payload is the
 * index of the first visible page of the new pair (the left one, or the only
 * one, if it stands alone).
 */
export type FlipBookEmits = (e: 'flip', page: number) => void;

export interface FlipBookSlots {}
