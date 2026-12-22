import type {
  UseCaseBranchStage,
  UseCaseLabels,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * BranchMap — the station where the line opens into one branch per surface.
 * Each surface is a lane with the stages of its branch and how many stories
 * are at each one; the lane is a button that filters the view by the surface.
 */
export interface BranchMapType {
  models: BranchMapModels;
  props: BranchMapProps;
  emits: BranchMapEmits;
}

export interface BranchMapModels {}

export interface BranchMapProps {
  /** The label of the station that opens into branches. */
  station: string;
  stages: readonly UseCaseBranchStage[];
  stories: readonly UseCaseStory[];
  /** The key of the chosen surface, or `null`. */
  selected?: string | null;
  labels?: Partial<UseCaseLabels>;
}

export type BranchMapEmits = (e: 'select', surface: string) => void;
