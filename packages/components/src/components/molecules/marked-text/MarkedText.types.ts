import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type { StorySegment } from '../../../utils/use-case-view/use-case-view.types';

/**
 * MarkedText — a text in stretches, where a marked stretch names something:
 * who acts, a surface, the system, a technology or a term. Each kind has its
 * own look and says what it is on hover; in black and white the kinds are
 * told apart by the line under them, not by the colour.
 */
export interface MarkedTextType {
  models: MarkedTextModels;
  props: MarkedTextProps;
  emits: MarkedTextEmits;
}

export interface MarkedTextModels {}

export interface MarkedTextProps {
  segments: readonly StorySegment[];
  /** Shows the text with no mark at all. Default `false`. */
  plain?: boolean;
  /** The names of the kinds of mark. Default English. */
  labels?: Partial<UseCaseReaderLabels>;
}

export type MarkedTextEmits = Record<string, never>;
