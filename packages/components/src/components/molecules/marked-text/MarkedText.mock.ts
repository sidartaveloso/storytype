import {
  segmentsOf,
  USE_CASE_READER_LABELS_PT_BR,
} from '../../../utils/use-case-reader/use-case-reader';
import { useCaseReaderMock } from '../../../utils/use-case-reader/use-case-reader.mock';
import type {
  MarkedTextEmits,
  MarkedTextModels,
  MarkedTextProps,
  MarkedTextType,
} from './MarkedText.types';

const marked = useCaseReaderMock.stories.find(story => story.id === 'HU-AD-01');

/** A story with who acts, a surface, a technology and the system marked. */
export const markedTextMock: MarkedTextProps = {
  segments: marked ? segmentsOf(marked) : [],
};

/** The same text with no mark shown. */
export const markedTextPlainMock: MarkedTextProps = { ...markedTextMock, plain: true };

/** The names of the kinds in Brazilian Portuguese. */
export const markedTextPtBrMock: MarkedTextProps = {
  ...markedTextMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): MarkedTextType => {
  const props: MarkedTextProps = { ...markedTextMock };
  const models: MarkedTextModels = {};
  const emits = {} as MarkedTextEmits;
  return { props, models, emits } satisfies MarkedTextType as MarkedTextType;
};
