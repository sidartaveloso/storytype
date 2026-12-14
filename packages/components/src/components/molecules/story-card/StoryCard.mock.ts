import { sampleStory, useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  StoryCardEmits,
  StoryCardModels,
  StoryCardProps,
  StoryCardType,
} from './StoryCard.types';

/** The box of a chip near the top left of the viewport. */
export const storyCardAnchorMock = { top: 40, bottom: 60, left: 40, width: 46 } as const;

/** The card of a story with part at the next station, open under its chip. */
export const storyCardMock: StoryCardProps = {
  story: sampleStory('HU-AD-02'),
  stations: useCaseViewMock.stations,
  useCaseTitle: 'The orders',
  anchor: storyCardAnchorMock,
};

/** The card of a story with an open task. */
export const storyCardWithTaskMock: StoryCardProps = {
  ...storyCardMock,
  story: sampleStory('HU-AD-03'),
};

export const generateMockData = (): StoryCardType => {
  const props: StoryCardProps = { ...storyCardMock };
  const models: StoryCardModels = {};
  const emits = {} as StoryCardEmits;
  return { props, models, emits } satisfies StoryCardType as StoryCardType;
};
