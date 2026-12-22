import type { UseCaseWithStories } from '../../../utils/use-case-view/use-case-view';
import type {
  UseCase,
  UseCaseBadge,
  UseCaseBranching,
  UseCaseFilter,
  UseCaseLabels,
  UseCasePriority,
  UseCaseScenario,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';
import type { UseCaseCardExposed } from '../use-case-card/UseCaseCard.types';

/**
 * ScenarioSection — a scenario of the view: its title and summary, the names
 * of the stations over the rails (sticky while the section scrolls) and one
 * card per use case. Under a filter, the use cases out of it are hidden, and
 * a note says so when none is left.
 */
export interface ScenarioSectionType {
  models: ScenarioSectionModels;
  props: ScenarioSectionProps;
  emits: ScenarioSectionEmits;
}

export interface ScenarioSectionModels {}

export interface ScenarioSectionProps {
  scenario: UseCaseScenario;
  /** The use cases of the scenario with their stories (`scenariosOf` gives them). */
  useCases: readonly UseCaseWithStories[];
  stations: readonly UseCaseStation[];
  badges: readonly UseCaseBadge[];
  /** The priority order of the whole view: each card finds its own item. */
  priorities: readonly UseCasePriority[];
  /** What having no priority means. */
  noPriority: string;
  filter?: UseCaseFilter;
  /** The branches by surface, for the surface filter. Left out, a surface filters by what is not ready. */
  branching?: UseCaseBranching;
  /** Chips of stories that carry this badge are marked. */
  markedBadge?: string;
  /** When not empty, these stories are lit and the other chips dimmed. */
  litStories?: readonly string[];
  /** Ids of the stories with evidence. */
  evidenceStories?: readonly string[];
  /** The id of the story just arrived at: its row flashes. */
  arrivedStory?: string;
  /**
   * Ids of the use cases whose list of stories is unfolded. Left out, each
   * card keeps its own state; given, the consumer updates it on `toggle`.
   */
  openUseCases?: readonly string[];
  /** Where the names of the stations stick, from the top of the viewport, in pixels. Default 0. */
  stickyTop?: number;
  labels?: Partial<UseCaseLabels>;
}

/** The events of the cards, with the use case they come from. */
export interface ScenarioSectionEmits {
  (e: 'chipEnter', story: UseCaseStory, element: HTMLElement, useCase: UseCase): void;
  (e: 'chipLeave', story: UseCaseStory, useCase: UseCase): void;
  (e: 'chipFocus', story: UseCaseStory, element: HTMLElement, useCase: UseCase): void;
  (e: 'chipBlur', story: UseCaseStory, useCase: UseCase): void;
  (e: 'chipClick', story: UseCaseStory, event: MouseEvent, useCase: UseCase): void;
  (e: 'evidence', story: UseCaseStory, useCase: UseCase): void;
  (e: 'storyEnter', story: UseCaseStory, element: HTMLElement, useCase: UseCase): void;
  (e: 'storyLeave', story: UseCaseStory, useCase: UseCase): void;
  /** The list of stories of a use case was unfolded or folded. */
  (e: 'toggle', useCaseId: string, open: boolean): void;
}

/** What the section exposes to its parent. */
export interface ScenarioSectionExposed {
  /** The card of a use case of this scenario, or `null`. */
  card: (useCaseId: string) => UseCaseCardExposed | null;
}
