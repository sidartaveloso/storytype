import type {
  CastMember,
  UseCaseCast,
  UseCaseLabels,
  UseCasePending,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * CastPanel — the band of the cast: the characters that name the examples
 * of the system, one card each, what the system still lacks (a character in
 * no test, a story with no character, the identity under a prism) and the
 * credit of every portrait.
 */
export interface CastPanelType {
  models: CastPanelModels;
  props: CastPanelProps;
  emits: CastPanelEmits;
}

export interface CastPanelModels {}

export interface CastPanelProps {
  cast: UseCaseCast;
  /** What the system lacks outside the cast, shown with the pending of the cast. */
  pending?: readonly UseCasePending[];
  /** The stories of the view: their titles and how many there are. */
  stories: readonly UseCaseStory[];
  /** The id of the character lit up, or `null`. */
  litMember?: string | null;
  /** The texts of the band. Default English. */
  labels?: Partial<UseCaseLabels>;
  /** The id of the section, to link to the band. Default `cast`. */
  id?: string;
}

/** The events of the cards: `enter` / `leave` a character, `go` to a story. */
export interface CastPanelEmits {
  (e: 'enter', member: CastMember): void;
  (e: 'leave', member: CastMember): void;
  (e: 'go', storyId: string): void;
}

export interface CastPanelSlots {
  /** How each character looks, forwarded to the card. */
  appearance?: (props: { member: CastMember }) => unknown;
}
