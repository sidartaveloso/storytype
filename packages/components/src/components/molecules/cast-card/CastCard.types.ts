import type { CastMember, UseCaseLabels } from '../../../utils/use-case-view/use-case-view.types';

/**
 * CastCard — the card of a character of the cast: the portrait (or the
 * initials), the name, the part, why the character plays it, how many
 * stories they are in (with a balloon listing them) and whether they appear
 * in any test. Hovering or focusing the card lights up their stories.
 */
export interface CastCardType {
  models: CastCardModels;
  props: CastCardProps;
  emits: CastCardEmits;
}

export interface CastCardModels {}

export interface CastCardProps {
  member: CastMember;
  /** The title of each story, by its id, for the balloon. */
  storyTitles: Readonly<Record<string, string>>;
  /** How many stories the system has, for the name read by screen readers. */
  totalStories: number;
  /** Lit up (the card or one of its stories is in focus). */
  lit?: boolean;
  /** The texts of the card. Default English. */
  labels?: Partial<UseCaseLabels>;
}

/**
 * `enter` / `leave`: the pointer or the focus came to the card or left it.
 * `go`: the person asked for a story (the first one, from the count, or the
 * one chosen in the balloon).
 */
export interface CastCardEmits {
  (e: 'enter', member: CastMember): void;
  (e: 'leave', member: CastMember): void;
  (e: 'go', storyId: string): void;
}

export interface CastCardSlots {
  /** How the character looks, when the identity of the system declares it. Shown after `why`. */
  appearance?: (props: { member: CastMember }) => unknown;
}
