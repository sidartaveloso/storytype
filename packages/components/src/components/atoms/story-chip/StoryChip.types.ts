import type { UseCaseStory } from '../../../utils/use-case-view/use-case-view.types';

/**
 * StoryChip — the numbered chip of a story, stopped at its station on the
 * rail. A link to the story; › when part of it is already at the next
 * station, ~ (dashed) when it is marked, such as passing with a simulated
 * outside service.
 */
export interface StoryChipType {
  models: StoryChipModels;
  props: StoryChipProps;
  emits: StoryChipEmits;
}

export interface StoryChipModels {}

export interface StoryChipProps {
  story: Pick<UseCaseStory, 'id' | 'shortId' | 'title' | 'ahead'>;
  /** Marked (dashed, with ~): the page decides which badge marks a chip. */
  marked?: boolean;
  /** Lit up (a character of it is in focus). */
  lit?: boolean;
  /** Dimmed (another character is in focus). */
  dimmed?: boolean;
  /** Where the chip leads. Default `#<id of the story>`. */
  href?: string;
}

export type StoryChipEmits = Record<string, never>;
