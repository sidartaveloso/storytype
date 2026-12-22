import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import {
  useCaseReaderBareMock,
  useCaseReaderMock,
} from '../../../utils/use-case-reader/use-case-reader.mock';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import type {
  UseCaseReaderEmits,
  UseCaseReaderModels,
  UseCaseReaderProps,
  UseCaseReaderType,
} from './UseCaseReader.types';

/** The sample view on the production line, with everything the reader shows. */
export const useCaseReaderPropsMock: UseCaseReaderProps = {
  data: useCaseReaderMock,
  markedBadge: 'simulated',
};

/** The same view as a document. */
export const useCaseReaderDocumentMock: UseCaseReaderProps = {
  ...useCaseReaderPropsMock,
  format: 'document',
  focused: 'HU-AD-04',
};

/** The cast map open, with a character picked. */
export const useCaseReaderCastMapMock: UseCaseReaderProps = {
  ...useCaseReaderPropsMock,
  castMapOpen: true,
  facet: { kind: 'member', value: 'socrates' },
};

/** A view from before the reader: no technology, no cast map, no document data. */
export const useCaseReaderBarePropsMock: UseCaseReaderProps = { data: useCaseReaderBareMock };

/** The same view with every text in Brazilian Portuguese. */
export const useCaseReaderPortugueseMock: UseCaseReaderProps = {
  ...useCaseReaderPropsMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
  viewLabels: USE_CASE_LABELS_PT_BR,
  frameLabels: {
    contents: 'Conteúdo',
    closeContents: 'Fechar o conteúdo',
    guideSwitch: 'Guia',
    navigationSwitch: 'Navegação',
    simpleReading: 'Ler em palavras simples',
    guide: 'Guia',
    openGuide: 'Explicar esta parte',
    previous: 'Anterior',
    next: 'Seguinte',
    close: 'Fechar',
    guidePosition: (current, total) => `${current} de ${total}`,
  },
};

export const generateMockData = (): UseCaseReaderType => {
  const props: UseCaseReaderProps = { ...useCaseReaderPropsMock };
  const models: UseCaseReaderModels = {
    format: 'line',
    focused: undefined,
    facet: null,
    printMode: 'color',
    simpleReading: false,
    castMapOpen: false,
  };
  const emits = (() => undefined) as UseCaseReaderEmits;
  return { props, models, emits } satisfies UseCaseReaderType as UseCaseReaderType;
};
