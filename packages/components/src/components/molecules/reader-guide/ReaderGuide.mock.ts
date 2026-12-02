import { READER_SAMPLE_ITEMS } from '../reader-navigation/ReaderNavigation.mock';
import type {
  ReaderGuideEmits,
  ReaderGuideModels,
  ReaderGuideProps,
  ReaderGuideType,
} from './ReaderGuide.types';

/** The guide of the second clause of the sample agreement. */
export const readerGuideMock: ReaderGuideProps = {
  item: READER_SAMPLE_ITEMS[1],
  index: 1,
  total: READER_SAMPLE_ITEMS.length,
  eyebrow: 'In plain words',
};

/** With a detail open: the way back shows. */
export const readerGuideDetailMock: ReaderGuideProps = { ...readerGuideMock, detailOpen: true };

/** As a sheet on a narrow screen: with the close button. */
export const readerGuideClosableMock: ReaderGuideProps = { ...readerGuideMock, closable: true };

/** A single panel without previous and next, in Brazilian Portuguese. */
export const readerGuidePortugueseMock: ReaderGuideProps = {
  item: { id: 'inicio', title: 'Por que esta página existe' },
  eyebrow: 'Em palavras simples',
  labels: { guide: 'Guia' },
};

export const generateMockData = (): ReaderGuideType => {
  const props: ReaderGuideProps = { ...readerGuideMock };
  const models: ReaderGuideModels = {};
  const emits: ReaderGuideEmits = (() => undefined) as ReaderGuideEmits;

  return { props, models, emits } satisfies ReaderGuideType as ReaderGuideType;
};
