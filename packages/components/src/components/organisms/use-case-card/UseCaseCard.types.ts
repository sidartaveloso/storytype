import type {
  UseCase,
  UseCaseBadge,
  UseCaseBranching,
  UseCaseFilter,
  UseCaseLabels,
  UseCasePriority,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * UseCaseCard — one use case of a scenario: its title and priority, the rail
 * of its stories through the stations, and the list of its stories, folded.
 */
export interface UseCaseCardType {
  models: UseCaseCardModels;
  props: UseCaseCardProps;
  emits: UseCaseCardEmits;
}

export interface UseCaseCardModels {
  /** Whether the list of stories is unfolded. Default `false`. */
  open?: boolean;
}

export interface UseCaseCardProps {
  useCase: UseCase;
  /** The stories of the use case. */
  stories: readonly UseCaseStory[];
  stations: readonly UseCaseStation[];
  badges: readonly UseCaseBadge[];
  /** The item of the priority order the use case is in, or `null`. */
  priority: UseCasePriority | null;
  /** What having no priority means, on hover of the `No priority` tag. */
  noPriority: string;
  /** Chips of stories that carry this badge are marked. */
  markedBadge?: string;
  /** When not empty, these stories are lit (chips and rows) and the other chips dimmed. */
  litStories?: readonly string[];
  /** Ids of the stories with evidence: their rows get the evidence button. */
  evidenceStories?: readonly string[];
  /** The filter of the view: stories out of it are hidden in the list. */
  filter?: UseCaseFilter;
  /** The branches by surface, for the surface filter. */
  branching?: UseCaseBranching;
  /** The id of the story just arrived at: its row flashes. */
  arrivedStory?: string;
  labels?: Partial<UseCaseLabels>;
}

/** The chip events of the rail and the events of the rows, as they come. */
export interface UseCaseCardEmits {
  (e: 'chipEnter', story: UseCaseStory, element: HTMLElement): void;
  (e: 'chipLeave', story: UseCaseStory): void;
  (e: 'chipFocus', story: UseCaseStory, element: HTMLElement): void;
  (e: 'chipBlur', story: UseCaseStory): void;
  (e: 'chipClick', story: UseCaseStory, event: MouseEvent): void;
  (e: 'evidence', story: UseCaseStory): void;
  (e: 'storyEnter', story: UseCaseStory, element: HTMLElement): void;
  (e: 'storyLeave', story: UseCaseStory): void;
  (e: 'update:open', open: boolean): void;
}

/** What the card exposes to its parent. */
export interface UseCaseCardExposed {
  /** The viewport x centre of the point of each station on the rail. */
  markerCenters: () => number[];
  /** The `article` of the card. */
  element: () => HTMLElement | null;
}
