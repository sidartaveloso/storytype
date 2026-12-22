import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import { SAMPLE_DOCUMENT_RECORD } from '../../../utils/use-case-reader/use-case-reader.mock';
import type {
  DocumentAuthenticityEmits,
  DocumentAuthenticityModels,
  DocumentAuthenticityProps,
  DocumentAuthenticityType,
} from './DocumentAuthenticity.types';

/** A square of four blocks standing for the code that opens the validation. */
export const SAMPLE_VALIDATION_CODE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><rect x="10" y="10" width="30" height="30" fill="#17151f"/><rect x="60" y="10" width="30" height="30" fill="#17151f"/><rect x="10" y="60" width="30" height="30" fill="#17151f"/><rect x="64" y="64" width="22" height="22" fill="none" stroke="#17151f" stroke-width="8"/></svg>'
)}`;

/** The validation sheet of a registered document, with the code as an image. */
export const documentAuthenticityMock: DocumentAuthenticityProps = {
  record: { ...SAMPLE_DOCUMENT_RECORD, validationCode: SAMPLE_VALIDATION_CODE },
  content: '11 stories in 2 chapters',
};

/** A version superseded by a newer one, with no image of the code. */
export const documentAuthenticitySupersededMock: DocumentAuthenticityProps = {
  record: { ...SAMPLE_DOCUMENT_RECORD, status: 'superseded' },
};

/** The texts of the sheet in Brazilian Portuguese. */
export const documentAuthenticityPtBrMock: DocumentAuthenticityProps = {
  ...documentAuthenticityMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

export const generateMockData = (): DocumentAuthenticityType => {
  const props: DocumentAuthenticityProps = { ...documentAuthenticityMock };
  const models: DocumentAuthenticityModels = {};
  const emits = {} as DocumentAuthenticityEmits;
  return { props, models, emits } satisfies DocumentAuthenticityType as DocumentAuthenticityType;
};
