import { sampleStory, useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type { StoryRowEmits, StoryRowModels, StoryRowProps, StoryRowType } from './StoryRow.types';

const line = { stations: useCaseViewMock.stations, badges: useCaseViewMock.badges } as const;

/** A story with priority and no open task: the lack is in alert. */
export const storyRowMock: StoryRowProps = {
  ...line,
  story: sampleStory('HU-AD-01'),
  hasEvidence: true,
};

/** A story with an open task citing it. */
export const storyRowWithTaskMock: StoryRowProps = { ...line, story: sampleStory('HU-AD-03') };

/** A story with a badge and part of it at the next station. */
export const storyRowBadgedMock: StoryRowProps = { ...line, story: sampleStory('HU-AD-04') };

/** A story at the last station: no task line. */
export const storyRowAtTheEndMock: StoryRowProps = { ...line, story: sampleStory('HU-AD-08') };

/** A story out of the line, with no surface and no priority. */
export const storyRowOffLineMock: StoryRowProps = { ...line, story: sampleStory('HU-AD-11') };

/** A story the cast knows, with no character in it. */
export const storyRowNoCharacterMock: StoryRowProps = {
  ...line,
  story: { ...sampleStory('HU-AD-10'), characters: [] },
};

export const generateMockData = (): StoryRowType => {
  const props: StoryRowProps = { ...storyRowMock };
  const models: StoryRowModels = {};
  const emits = {} as StoryRowEmits;
  return { props, models, emits } satisfies StoryRowType as StoryRowType;
};
