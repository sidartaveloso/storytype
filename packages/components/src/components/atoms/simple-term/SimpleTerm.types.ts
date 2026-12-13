/**
 * SimpleTerm — a marked term of a text, with a simple version beside the
 * original. Inside a reader (or anything that provides the simple reading)
 * it shows the simple version while the simple reading is on, and the
 * original otherwise. The other version stays in the `title`, so nothing is
 * lost on the way.
 */
export interface SimpleTermType {
  models: SimpleTermModels;
  props: SimpleTermProps;
  emits: SimpleTermEmits;
}

export interface SimpleTermModels {}

export interface SimpleTermProps {
  /** The original wording. The default slot replaces it for rich text. */
  term?: string;
  /** The simple wording. The `simple` slot replaces it for rich text. */
  simple?: string;
  /**
   * Forces a version: `true` the simple, `false` the original. Left out, the
   * term follows the simple reading provided around it.
   */
  simpleReading?: boolean;
}

export type SimpleTermEmits = Record<string, never>;

export interface SimpleTermSlots {
  /** The original wording, when it is more than text. */
  default?: () => unknown;
  /** The simple wording, when it is more than text. */
  simple?: () => unknown;
}
