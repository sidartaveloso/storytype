import type {
  StoryCharacter,
  UseCaseBadge,
  UseCaseLabels,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StoryRow — one story in the list of its use case: id, title, the station it
 * is at and its badges; then who acts and why it is stopped, the surfaces it
 * reaches people by, the next step, the open tasks that cite it and the
 * characters of the cast in it.
 */
export interface StoryRowType {
  models: StoryRowModels;
  props: StoryRowProps;
  emits: StoryRowEmits;
}

export interface StoryRowModels {}

export interface StoryRowProps {
  story: UseCaseStory;
  /** The stations of the line, to name the one the story is at. */
  stations: readonly UseCaseStation[];
  /** The badges of the view, to name the ones the story carries. */
  badges: readonly UseCaseBadge[];
  labels?: Partial<UseCaseLabels>;
  /** The story has evidence: shows the button that opens it. */
  hasEvidence?: boolean;
  /** Lit up (a character of it is in focus): a bar on the left. */
  lit?: boolean;
  /** Just arrived at (from a link): the background flashes once. */
  arrived?: boolean;
  /** Out of the filter: not shown. */
  hidden?: boolean;
  /** How long the flash of `arrived` lasts, in milliseconds. Default 1600. */
  arrivalDuration?: number;
}

/**
 * `evidence`: the evidence button was clicked. `enter` / `leave`: the pointer
 * entered or left the row (the element is the row, to place the evidence
 * trail by it).
 */
export interface StoryRowEmits {
  (e: 'evidence', story: UseCaseStory): void;
  (e: 'enter', story: UseCaseStory, element: HTMLElement): void;
  (e: 'leave', story: UseCaseStory): void;
}

export interface StoryRowSlots {
  /**
   * The characters line, shown only when `story.characters` is defined.
   * Default: `labels.characters` and a tag per character, or
   * `labels.noCharacter` when the list is empty.
   */
  characters?: (props: { characters: readonly StoryCharacter[]; story: UseCaseStory }) => unknown;
}
