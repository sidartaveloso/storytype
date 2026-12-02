/**
 * A printable fragment: the markup of one item (an `<article>`, not a whole
 * document) with its own `<style>`, to be inlined in a page that prints many
 * of them — a sheet of stickers, a list of cards.
 */

/** A fragment taken apart. */
export interface SplitFragment {
  /** Every style block, joined. Empty when the fragment has none. */
  css: string;
  /** The fragment without its style blocks. */
  body: string;
}

/** Gives the stylesheet back: call it when the item no longer needs it. Safe to call twice. */
export type ReleaseFragmentCss = () => void;
