import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import {
  useCaseReaderDraftMock,
  useCaseReaderMock,
} from '../../../utils/use-case-reader/use-case-reader.mock';
import type {
  StoryDocumentEmits,
  StoryDocumentModels,
  StoryDocumentProps,
  StoryDocumentType,
} from './StoryDocument.types';

/** The registered document of the sample, with a story in focus. */
export const storyDocumentMock: StoryDocumentProps = {
  data: useCaseReaderMock,
  focused: 'HU-AD-01',
};

/** The same document in black and white. */
export const storyDocumentMonochromeMock: StoryDocumentProps = {
  ...storyDocumentMock,
  printMode: 'bw',
};

/** A draft: no registration, so no validation sheet. */
export const storyDocumentDraftMock: StoryDocumentProps = { data: useCaseReaderDraftMock };

/** Two stories lit, the others dimmed, read in plain words. */
export const storyDocumentLitMock: StoryDocumentProps = {
  ...storyDocumentMock,
  litStories: ['HU-AD-04', 'HU-AD-05'],
  simpleReading: true,
};

/** The texts of the document in Brazilian Portuguese. */
export const storyDocumentPtBrMock: StoryDocumentProps = {
  ...storyDocumentMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): StoryDocumentType => {
  const props: StoryDocumentProps = { ...storyDocumentMock };
  const models: StoryDocumentModels = {};
  const emits = (() => undefined) as StoryDocumentEmits;
  return { props, models, emits } satisfies StoryDocumentType as StoryDocumentType;
};
