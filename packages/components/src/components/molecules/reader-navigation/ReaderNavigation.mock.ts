import type {
  ReaderItem,
  ReaderNavigationEmits,
  ReaderNavigationModels,
  ReaderNavigationProps,
  ReaderNavigationType,
} from './ReaderNavigation.types';

/** The sections of a sample service agreement, used across the reader's stories. */
export const READER_SAMPLE_ITEMS: readonly ReaderItem[] = [
  { id: 'scope', title: 'What the work is', subtitle: 'Scope of services' },
  { id: 'payment', title: 'How and when you pay', subtitle: 'Fees and payment' },
  { id: 'ownership', title: 'Who owns what is made', subtitle: 'Intellectual property' },
  { id: 'secrecy', title: 'What stays between us', subtitle: 'Confidentiality' },
  { id: 'ending', title: 'How it ends', subtitle: 'Term and termination' },
];

export const readerNavigationMock: ReaderNavigationProps = {
  items: READER_SAMPLE_ITEMS,
  current: 'payment',
  heading: 'Clauses',
};

/** Without numbers, in Brazilian Portuguese. */
export const readerNavigationPortugueseMock: ReaderNavigationProps = {
  items: [
    { id: 'inicio', title: 'Por que esta página existe', number: false },
    { id: 'prazo', title: 'Prazo e próxima entrega', number: false },
    { id: 'pendencias', title: 'O que depende de você', number: false },
  ],
  current: 'prazo',
  heading: 'Seções',
  labels: { navigation: 'Sumário' },
};

export const generateMockData = (): ReaderNavigationType => {
  const props: ReaderNavigationProps = { ...readerNavigationMock };
  const models: ReaderNavigationModels = {};
  const emits: ReaderNavigationEmits = (() => undefined) as ReaderNavigationEmits;

  return { props, models, emits } satisfies ReaderNavigationType as ReaderNavigationType;
};
