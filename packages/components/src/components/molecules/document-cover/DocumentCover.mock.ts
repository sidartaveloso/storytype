import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import { SAMPLE_DOCUMENT_RECORD } from '../../../utils/use-case-reader/use-case-reader.mock';
import type {
  DocumentCoverEmits,
  DocumentCoverModels,
  DocumentCoverProps,
  DocumentCoverType,
} from './DocumentCover.types';

/** The cover of a registered document. */
export const documentCoverMock: DocumentCoverProps = {
  title: 'Use cases of the Agora Diner',
  lead: 'What the diner does for each regular, written as stories.',
  content: '11 stories in 2 chapters',
  record: SAMPLE_DOCUMENT_RECORD,
};

/** The cover of a draft: no registration. */
export const documentCoverDraftMock: DocumentCoverProps = {
  title: documentCoverMock.title,
  lead: documentCoverMock.lead,
  content: documentCoverMock.content,
};

/** A version that no longer stands. */
export const documentCoverRevokedMock: DocumentCoverProps = {
  ...documentCoverMock,
  record: { ...SAMPLE_DOCUMENT_RECORD, status: 'revoked' },
};

/** The texts of the cover in Brazilian Portuguese. */
export const documentCoverPtBrMock: DocumentCoverProps = {
  ...documentCoverMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): DocumentCoverType => {
  const props: DocumentCoverProps = { ...documentCoverMock };
  const models: DocumentCoverModels = {};
  const emits = {} as DocumentCoverEmits;
  return { props, models, emits } satisfies DocumentCoverType as DocumentCoverType;
};
