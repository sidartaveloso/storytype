import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import type {
  DocumentToolbarEmits,
  DocumentToolbarModels,
  DocumentToolbarProps,
  DocumentToolbarType,
} from './DocumentToolbar.types';

/** The bar of a registered document of five sheets, in colour. */
export const documentToolbarMock: DocumentToolbarProps = {
  title: 'Use cases of the Agora Diner',
  sheets: 5,
  details: ['version 1', 'registered'],
};

/** The same bar in black and white. */
export const documentToolbarMonochromeMock: DocumentToolbarProps = {
  ...documentToolbarMock,
  printMode: 'bw',
};

/** The texts of the bar in Brazilian Portuguese. */
export const documentToolbarPtBrMock: DocumentToolbarProps = {
  title: 'Casos de uso da Lanchonete da Ágora',
  sheets: 5,
  details: ['versão 1', 'registrado'],
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): DocumentToolbarType => {
  const props: DocumentToolbarProps = { ...documentToolbarMock };
  const models: DocumentToolbarModels = { printMode: 'color' };
  const emits = (() => undefined) as DocumentToolbarEmits;
  return { props, models, emits } satisfies DocumentToolbarType as DocumentToolbarType;
};
