import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type {
  UseCaseStory,
  UseCaseViewData,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StoryGuide — what the guide of a reader says about the story in focus, as
 * answers: who acts and in which use case, the scene, where the story is on
 * the line, how it reaches who uses it, what is missing, the tasks that cite
 * it and the characters in it. With the simple reading on, it opens with the
 * story in plain words.
 */
export interface StoryGuideType {
  models: StoryGuideModels;
  props: StoryGuideProps;
  emits: StoryGuideEmits;
}

export interface StoryGuideModels {}

export interface StoryGuideProps {
  story: UseCaseStory;
  /** The view the story belongs to: its stations, branches, use cases and cast. */
  data: UseCaseViewData;
  /** Opens with the story in plain words, when it has them. Default `false`. */
  simpleReading?: boolean;
  labels?: Partial<UseCaseReaderLabels>;
}

export type StoryGuideEmits = Record<string, never>;

export interface StoryGuideSlots {
  /** Replaces the scene (a drawing made on the spot, for instance). */
  scene?: (props: { story: UseCaseStory }) => unknown;
}
