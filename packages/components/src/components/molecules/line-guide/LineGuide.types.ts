import type {
  UseCaseBadge,
  UseCaseLabels,
  UseCaseScenario,
  UseCaseStation,
  UseCaseTerm,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * LineGuide — "what each station means and what can be trusted": a
 * disclosure with what reaching each station means, where the view comes
 * from (the day it was made, the provenance, each badge, the origin of each
 * scenario, what having no priority means) and the glossary.
 */
export interface LineGuideType {
  models: LineGuideModels;
  props: LineGuideProps;
  emits: LineGuideEmits;
}

export interface LineGuideModels {
  /** Whether the guide is open (`v-model:open`). Default `false`. */
  open?: boolean;
}

export interface LineGuideProps {
  stations: readonly UseCaseStation[];
  badges: readonly UseCaseBadge[];
  /** The scenarios with an `origin` get a line each. */
  scenarios: readonly UseCaseScenario[];
  provenance: readonly string[];
  glossary: readonly UseCaseTerm[];
  /** What having no priority means. */
  noPriority: string;
  /** The day the view was made (ISO date). */
  generatedAt: string;
  labels?: Partial<UseCaseLabels>;
}

/** `update:open`: the reader opened or closed the guide. */
export type LineGuideEmits = (e: 'update:open', open: boolean) => void;
