import type {
  UseCase,
  UseCaseLabels,
  UseCasePriority,
  UseCaseScenario,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * PriorityList — the priority order: each priority with links to its use
 * cases, the reason, and how many stories it holds and how many of them have
 * no open task citing them.
 */
export interface PriorityListType {
  models: PriorityListModels;
  props: PriorityListProps;
  emits: PriorityListEmits;
}

export interface PriorityListModels {}

export interface PriorityListProps {
  priorities: readonly UseCasePriority[];
  scenarios: readonly UseCaseScenario[];
  useCases: readonly UseCase[];
  stories: readonly UseCaseStory[];
  /** How many stations the line has: a story at the last one needs no task. */
  stationCount: number;
  labels?: Partial<UseCaseLabels>;
}

/** `go`: a link to a use case was clicked (its anchor, without `#`); the link still navigates. */
export type PriorityListEmits = (e: 'go', anchor: string) => void;

export interface PriorityListSlots {
  /** Before the list (the page puts its mascot there). */
  before?: () => unknown;
}
