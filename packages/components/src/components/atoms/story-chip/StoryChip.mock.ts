import { sampleStory } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  StoryChipEmits,
  StoryChipModels,
  StoryChipProps,
  StoryChipType,
} from './StoryChip.types';

/** A story stopped at its station. */
export const storyChipMock: StoryChipProps = { story: sampleStory('HU-HD-01') };

/** Part of it already at the next station. */
export const storyChipAheadMock: StoryChipProps = { story: sampleStory('HU-HD-02') };

/** Passing with a simulated outside service. */
export const storyChipMarkedMock: StoryChipProps = { story: sampleStory('HU-HD-04'), marked: true };

export const generateMockData = (): StoryChipType => {
  const props: StoryChipProps = { ...storyChipMock };
  const models: StoryChipModels = {};
  const emits = {} as StoryChipEmits;
  return { props, models, emits } satisfies StoryChipType as StoryChipType;
};
