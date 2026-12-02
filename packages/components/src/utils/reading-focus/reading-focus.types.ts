/**
 * Where an item of a reader is on screen: its id and the top and bottom of
 * its box, in px from the top of the viewport (as `getBoundingClientRect`
 * gives them).
 */
export interface ItemBox {
  readonly id: string;
  readonly top: number;
  readonly bottom: number;
}

/** Where the reading is, to pick the item in focus. */
export interface ReadingLine {
  /** The reading line, in px from the top of the viewport. */
  readonly line: number;
  /** The page (or the area that scrolls) reached its end. */
  readonly atEnd: boolean;
  /**
   * The item in focus and the visible band (top and bottom, in px from the top
   * of the viewport). At the end of the page, an item in focus that is still
   * in the band keeps the focus: going to an item near the end must not hand
   * the focus to the last one.
   */
  readonly current?: string;
  readonly visibleTop?: number;
  readonly visibleBottom?: number;
}

/**
 * The state of a reader that goes in the address, after the `#`:
 * `<item>&guide=0&simple=1&t=42`. Every part is optional.
 *
 * - `item`: the item in focus.
 * - `guide`: `false` when the guide was hidden (`guide=0`); left out, it is shown.
 * - `simple`: `true` when the simple reading is on (`simple=1`).
 * - `time`: the point of the audio, in whole seconds (`t=42`).
 */
export interface ReaderAddress {
  readonly item?: string;
  readonly guide?: boolean;
  readonly simple?: boolean;
  readonly time?: number;
}

/** An item that starts at an instant of a recording, in seconds. */
export interface TimedItem {
  readonly id: string;
  readonly start: number;
}

/**
 * What is on screen while reading, to pick the item in focus: the boxes of
 * the items and the visible band (px from the top of the viewport), and how
 * far the page (or the area that scrolls) is scrolled.
 */
export interface ReadingView {
  readonly boxes: readonly ItemBox[];
  /** The top of the visible band, under whatever is stuck at the top. */
  readonly visibleTop: number;
  readonly visibleBottom: number;
  readonly scrollTop: number;
  readonly clientHeight: number;
  readonly scrollHeight: number;
  /** Where the reading line rests, as a share of the visible band. Default 0.35. */
  readonly ratio?: number;
  /**
   * An item the reader went to (by the navigation, the guide, the address):
   * at the end of the page it keeps the focus while still on screen.
   */
  readonly keep?: string;
}
