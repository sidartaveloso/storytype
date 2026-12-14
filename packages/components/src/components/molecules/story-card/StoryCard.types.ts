import type {
  UseCaseLabels,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StoryCard — the floating card of a story, opened over its chip on the rail:
 * where it is, why, what is next, the open tasks that cite it and a link to
 * the story in the list. Placed below the chip when it fits, above otherwise,
 * always inside the viewport.
 */
export interface StoryCardType {
  models: StoryCardModels;
  props: StoryCardProps;
  emits: StoryCardEmits;
}

export interface StoryCardModels {}

/** The box the card is placed by (a `DOMRect` from `getBoundingClientRect()`). */
export type StoryCardAnchor = Pick<DOMRectReadOnly, 'top' | 'bottom' | 'left' | 'width'>;

export interface StoryCardProps {
  story: UseCaseStory;
  stations: readonly UseCaseStation[];
  /** The title of the use case of the story, on the top line. */
  useCaseTitle: string;
  labels?: Partial<UseCaseLabels>;
  /** The box of the chip the card belongs to. `null` hides the card. */
  anchor: StoryCardAnchor | null;
  /** The id of the card, for `aria-describedby`. Default `storytype-story-card`. */
  id?: string;
  /** The widest the card gets, in pixels. Default 340. */
  width?: number;
  /** The gap between the chip and the card, in pixels. Default 8. */
  gap?: number;
  /** The least distance from the card to the edges of the viewport, in pixels. Default 8. */
  margin?: number;
}

/**
 * `enter` / `leave`: the pointer entered or left the card (the consumer keeps
 * it open meanwhile). `go`: the link to the story was followed.
 */
export interface StoryCardEmits {
  (e: 'enter'): void;
  (e: 'leave'): void;
  (e: 'go', story: UseCaseStory): void;
}
