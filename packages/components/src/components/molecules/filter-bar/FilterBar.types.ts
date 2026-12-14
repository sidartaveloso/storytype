import type {
  UseCaseBadge,
  UseCaseFilter,
  UseCaseLabels,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * FilterBar — the choice of what to see: one pill per station and one per
 * badge, each with how many stories it has. Pressing one shows only the use
 * cases with a story there; pressing it again, or "show everything again",
 * clears the filter. Discreet by default: the pills stay out of sight (the
 * map does the same job) until the keyboard reaches them.
 */
export interface FilterBarType {
  models: FilterBarModels;
  props: FilterBarProps;
  emits: FilterBarEmits;
}

export interface FilterBarModels {
  /** The filter on (`v-model:filter`); `null` shows everything. */
  filter?: UseCaseFilter;
}

export interface FilterBarProps {
  stations: readonly UseCaseStation[];
  badges: readonly UseCaseBadge[];
  /** Every story of the view, to count the stories of each pill. */
  stories: readonly UseCaseStory[];
  /** Hide the pills from sight until the focus is inside them. Default `true`. */
  discreet?: boolean;
  labels?: Partial<UseCaseLabels>;
}

/** `update:filter`: a pill was pressed (its filter) or released, or "show all" was clicked (`null`). */
export type FilterBarEmits = (e: 'update:filter', filter: UseCaseFilter) => void;
