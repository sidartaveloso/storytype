import type {
  UseCaseBranchStage,
  UseCaseLabels,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * SurfaceTable — the stories by surface: one row per story of the line that
 * requires a surface, one column per surface, and in each cell the stage the
 * branch of that surface has reached for the story, with why on hover. The
 * header of a column filters the view by its surface.
 */
export interface SurfaceTableType {
  models: SurfaceTableModels;
  props: SurfaceTableProps;
  emits: SurfaceTableEmits;
}

export interface SurfaceTableModels {}

export interface SurfaceTableProps {
  stages: readonly UseCaseBranchStage[];
  stories: readonly UseCaseStory[];
  /** The key of the chosen surface, or `null`. */
  selected?: string | null;
  labels?: Partial<UseCaseLabels>;
}

export interface SurfaceTableEmits {
  (e: 'select', surface: string): void;
  (e: 'go', story: string): void;
}
