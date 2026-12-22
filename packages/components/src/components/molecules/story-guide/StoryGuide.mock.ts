import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import { useCaseReaderMock } from '../../../utils/use-case-reader/use-case-reader.mock';
import type { UseCaseStory } from '../../../utils/use-case-view/use-case-view.types';
import type {
  StoryGuideEmits,
  StoryGuideModels,
  StoryGuideProps,
  StoryGuideType,
} from './StoryGuide.types';

const storyOf = (id: string): UseCaseStory => {
  const story = useCaseReaderMock.stories.find(item => item.id === id);
  if (!story) throw new Error(`The sample has no story ${id}`);
  return story;
};

/** A story with three surfaces at different stages, a task and two characters. */
export const storyGuideMock: StoryGuideProps = {
  story: storyOf('HU-AD-04'),
  data: useCaseReaderMock,
};

/** The same story opening in plain words. */
export const storyGuideSimpleMock: StoryGuideProps = { ...storyGuideMock, simpleReading: true };

/** A story no task cites. */
export const storyGuideNoTaskMock: StoryGuideProps = {
  story: storyOf('HU-AD-02'),
  data: useCaseReaderMock,
};

/** The texts of the guide in Brazilian Portuguese. */
export const storyGuidePtBrMock: StoryGuideProps = {
  ...storyGuideMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): StoryGuideType => {
  const props: StoryGuideProps = { ...storyGuideMock };
  const models: StoryGuideModels = {};
  const emits = {} as StoryGuideEmits;
  return { props, models, emits } satisfies StoryGuideType as StoryGuideType;
};
