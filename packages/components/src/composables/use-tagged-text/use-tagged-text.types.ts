import type { ComputedRef, Ref } from 'vue';
import type { TaggedRange, TextEdit, TextSpan } from '../../utils/tagged-text';

/** One state of a tagged text: what an undo brings back. */
export interface TaggedTextState {
  readonly text: string;
  readonly ranges: readonly TaggedRange[];
}

export interface UseTaggedTextOptions {
  /**
   * Whether a range whose text was edited still holds. Default: a marked tag
   * holds; a suggestion goes, because it was made for the text as it was.
   */
  readonly keepTouched?: (range: TaggedRange, text: string) => boolean;
  /**
   * Whether a new tag and one it overlaps may stay together, as with a name
   * inside a paragraph tagged as a whole. Default: never; the new one replaces
   * what it overlaps.
   */
  readonly mayOverlap?: (added: TaggedRange, existing: TaggedRange) => boolean;
  /** How many undo steps are kept. */
  readonly historyLimit?: number;
}

/**
 * The state a project keeps around the tagged text editor, for when it has no
 * state of its own to put there: the text, the ranges and the undo history.
 */
export interface UseTaggedTextReturn {
  readonly text: ComputedRef<string>;
  readonly ranges: ComputedRef<readonly TaggedRange[]>;
  readonly canUndo: ComputedRef<boolean>;
  readonly canRedo: ComputedRef<boolean>;
  /** The ranges the last edit removed, for the screen to say so. */
  readonly lastRemoved: Ref<readonly TaggedRange[]>;
  /** Applies one edit and takes the ranges along; typing on is one undo step. */
  applyEdit: (edit: TextEdit) => void;
  /** Marks a stretch with a type. What it overlaps is replaced, unless `mayOverlap` says it stays. */
  tag: (span: TextSpan, type: string, label?: string) => TaggedRange | null;
  /** Changes the type of a range. */
  retag: (id: string, type: string) => void;
  /** A suggestion becomes a marked tag. */
  accept: (id: string) => void;
  /** Takes a range away: a tag that is unmarked, a suggestion that is dismissed. */
  remove: (id: string) => void;
  /**
   * Takes the tags that came with a paste (`paste-tags` of the editor), each
   * with a new id. One that would overlap a tag already there, where
   * `mayOverlap` does not allow it, stays out. Gives the ones taken.
   */
  addPasted: (ranges: readonly TaggedRange[]) => readonly TaggedRange[];
  undo: () => void;
  redo: () => void;
  /** Starts over from another text, with a clean history. */
  reset: (state: TaggedTextState) => void;
}
