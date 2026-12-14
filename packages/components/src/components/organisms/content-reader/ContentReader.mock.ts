import {
  silentAudioUrl,
  TRANSCRIPT_SAMPLE_LINES,
} from '../../molecules/audio-transcript-player/AudioTranscriptPlayer.mock';
import { READER_SAMPLE_ITEMS } from '../../molecules/reader-navigation/ReaderNavigation.mock';
import type {
  ContentReaderEmits,
  ContentReaderModels,
  ContentReaderProps,
  ContentReaderType,
} from './ContentReader.types';

/**
 * A part of a sample text: plain words, or a term with its simple version
 * (what `SimpleTerm` shows).
 */
export type SamplePart = string | { readonly term: string; readonly simple: string };

/** The text and the plain-words explanation of each sample item, by id. */
export interface SampleSection {
  readonly text: readonly SamplePart[];
  readonly explanation: string;
  readonly why: string;
}

/** The sample service agreement of the reader's stories: generic, with no real party. */
export const READER_SAMPLE_SECTIONS: Readonly<Record<string, SampleSection>> = {
  scope: {
    text: [
      { term: 'The Contractor', simple: 'The studio' },
      ' shall design, build and deliver to ',
      { term: 'the Contracting Party', simple: 'you' },
      ' the website described in Annex I, in three deliveries, each subject to ',
      { term: 'acceptance', simple: 'your approval' },
      '.',
    ],
    explanation:
      'The studio builds the website of Annex I for you, in three deliveries you approve.',
    why: 'To say, in one place, what is being bought.',
  },
  payment: {
    text: [
      { term: 'The Contracting Party', simple: 'You' },
      ' shall pay ',
      { term: 'the Contractor', simple: 'the studio' },
      ' the fees of Annex II within ',
      { term: 'thirty (30) calendar days', simple: '30 days' },
      ' of the acceptance of each delivery. Late amounts bear interest of 1% per month.',
    ],
    explanation:
      'You pay each delivery within 30 days of approving it; late payments add 1% a month.',
    why: 'So both sides know when money is due and what being late costs.',
  },
  ownership: {
    text: [
      'All rights in the work produced under this Agreement are assigned to ',
      { term: 'the Contracting Party', simple: 'you' },
      ' upon full payment. ',
      { term: 'The Contractor', simple: 'The studio' },
      ' keeps its own tools and prior work.',
    ],
    explanation: 'Once it is paid, what was made for you is yours. The studio keeps its own tools.',
    why: 'To avoid doubt about who may use, change or sell the work.',
  },
  secrecy: {
    text: [
      'Each party shall keep confidential any ',
      { term: 'Confidential Information', simple: 'private information' },
      ' of the other for ',
      { term: 'five (5) years', simple: 'five years' },
      ' after the end of this Agreement.',
    ],
    explanation:
      'What each side learns about the other stays private for five years after the end.',
    why: 'Because the work shows each side things the public should not see.',
  },
  ending: {
    text: [
      'Either party may terminate this Agreement with ',
      { term: 'thirty (30) days’ written notice', simple: '30 days’ notice in writing' },
      '. Deliveries accepted until then remain due.',
    ],
    explanation:
      'Either side can end it with 30 days’ written notice; approved deliveries are still paid.',
    why: 'So nobody is stuck, and finished work is not lost.',
  },
};

/** The plain text of a sample part list, in one of its versions. */
export function sampleText(parts: readonly SamplePart[], simple = false): string {
  return parts
    .map(part => (typeof part === 'string' ? part : simple ? part.simple : part.term))
    .join('');
}

/** The parts of the sample episode: each starts where its lines start. */
export const READER_SAMPLE_EPISODE_PARTS = [
  { id: 'opening', title: 'What this episode is about', start: 0 },
  { id: 'scope-and-money', title: 'The work and the money', start: 4 },
  { id: 'rights-and-ending', title: 'Rights, secrets and the end', start: 14 },
] as const;

/** Scroll: the reading of the sample agreement, with the simple reading available. */
export const contentReaderMock: ContentReaderProps = {
  items: READER_SAMPLE_ITEMS,
  simpleReadingAvailable: true,
  navigationHeading: 'Clauses',
  guideEyebrow: 'In plain words',
};

/** The same, with the window still and each area scrolling on its own. */
export const contentReaderAreasMock: ContentReaderProps = {
  ...contentReaderMock,
  scrollMode: 'areas',
};

/** Sheets: the agreement on two sheets and a cover. */
export const contentReaderSheetsMock: ContentReaderProps = {
  ...contentReaderMock,
  format: 'sheets',
  sheets: 2,
  mobileGuide: 'sheet',
};

/** Audio: the episode, its three parts and its transcript. */
export const contentReaderAudioMock = (): ContentReaderProps => ({
  items: READER_SAMPLE_EPISODE_PARTS,
  format: 'audio',
  audio: { src: silentAudioUrl(24), lines: TRANSCRIPT_SAMPLE_LINES },
  navigationHeading: 'Parts',
  guideEyebrow: 'About this part',
});

/** Stage: the project draws the middle; the reader gives the frame. */
export const contentReaderStageMock: ContentReaderProps = {
  items: READER_SAMPLE_ITEMS,
  format: 'stage',
  conductor: 'playback',
  navigationHeading: 'Scenes',
  guideEyebrow: 'In this scene',
};

/** Only the content and the guide, in Brazilian Portuguese. */
export const contentReaderPortugueseMock: ContentReaderProps = {
  ...contentReaderMock,
  navigationVisible: false,
  navigationHeading: 'Cláusulas',
  guideEyebrow: 'Em palavras simples',
  labels: {
    contents: 'Sumário',
    closeContents: 'Fechar o sumário',
    guideSwitch: 'Guia',
    navigationSwitch: 'Sumário',
    simpleReading: 'Ler em linguagem simples',
    guide: 'Guia',
    openGuide: 'Explicar este trecho',
    previous: 'Anterior',
    next: 'Próximo',
    close: 'Fechar',
    back: 'Voltar ao resumo',
    sheetPosition: (c, t) => `Folha ${c} de ${t}`,
    guidePosition: (c, t) => `${c} de ${t}`,
  },
};

export const generateMockData = (): ContentReaderType => {
  const props: ContentReaderProps = { ...contentReaderMock };
  const models: ContentReaderModels = {
    focused: READER_SAMPLE_ITEMS[0]?.id,
    navigationVisible: true,
    guideVisible: true,
    simpleReading: false,
  };
  const emits: ContentReaderEmits = (() => undefined) as ContentReaderEmits;

  return { props, models, emits } satisfies ContentReaderType as ContentReaderType;
};
