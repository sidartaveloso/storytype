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

/**
 * The stylesheets one owner needs right now — a sheet, a list of cards. Each
 * distinct stylesheet is adopted once by the owner, and shared with any other
 * owner through `adoptFragmentCss`.
 */
export interface FragmentCssSet {
  /** Adopts the stylesheets that are new, releases those no longer listed. Empty strings are skipped. */
  sync(styles: Iterable<string>): void;
  /** Releases every stylesheet the owner holds — when it goes away. */
  releaseAll(): void;
}

/** What a `sync` has to do: the stylesheets to adopt, and those to release. */
export interface FragmentCssSyncPlan {
  adopt: string[];
  release: string[];
}
