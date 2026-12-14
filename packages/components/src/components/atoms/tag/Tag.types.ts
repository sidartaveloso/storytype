/**
 * Tag — a small pill that names something about an item: where a story is
 * (`outline`), a badge it carries (`dashed`), its priority (`soft`), the
 * lack of one (`muted`), or a character in it (`plain`).
 */
export type TagVariant = 'outline' | 'dashed' | 'soft' | 'muted' | 'plain';

export interface TagType {
  models: TagModels;
  props: TagProps;
  emits: TagEmits;
}

export interface TagModels {}

export interface TagProps {
  /** The text. The default slot replaces it. */
  label?: string;
  /** How the pill looks. Default `outline`. */
  variant?: TagVariant;
  /** A longer explanation, on hover. */
  hint?: string;
  /** The element to render. Default `span`. */
  as?: string;
}

export type TagEmits = Record<string, never>;

export interface TagSlots {
  default?: () => unknown;
}
