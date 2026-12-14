import type {
  UseCaseLabels,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StationRail — the production line of one use case: one stop per station,
 * with its point (passed ✓, partly passed ◐, occupied or not reached) and the
 * chips of the stories stopped there. The line between stops is green where
 * every story has passed and striped where only part of them has.
 */
export interface StationRailType {
  models: StationRailModels;
  props: StationRailProps;
  emits: StationRailEmits;
}

export interface StationRailModels {}

export interface StationRailProps {
  /** The stations of the line, in order. The rail has one stop per station. */
  stations: readonly UseCaseStation[];
  /** The stories of the use case. */
  stories: readonly UseCaseStory[];
  /** The title of the use case, for the accessible name of the rail. */
  useCaseTitle: string;
  /** Chips of stories that carry this badge are marked (dashed, with ~). */
  markedBadge?: string;
  /** When not empty, the chips of these stories are lit and the others dimmed. */
  litStories?: readonly string[];
  /** The accessible name of the rail. Default `labels.rail(useCaseTitle)`. */
  ariaLabel?: string;
  labels?: Partial<UseCaseLabels>;
}

/**
 * The chip events carry the story and, when the consumer needs to place
 * something by it (the story card), the chip element.
 */
export interface StationRailEmits {
  (e: 'chipEnter', story: UseCaseStory, element: HTMLElement): void;
  (e: 'chipLeave', story: UseCaseStory): void;
  (e: 'chipFocus', story: UseCaseStory, element: HTMLElement): void;
  (e: 'chipBlur', story: UseCaseStory): void;
  (e: 'chipClick', story: UseCaseStory, event: MouseEvent): void;
}

/** What the rail exposes to its parent. */
export interface StationRailExposed {
  /** The viewport x centre of the point of each station, in order. */
  markerCenters: () => number[];
}
