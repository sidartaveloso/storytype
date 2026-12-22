import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type { DocumentRecord } from '../../../utils/use-case-view/use-case-view.types';

/**
 * DocumentAuthenticity — the sheet that lets whoever receives a document
 * check it: the code that opens the validation, the key, the status, the
 * identifier, the version, the fingerprint and the three steps to check.
 */
export interface DocumentAuthenticityType {
  models: DocumentAuthenticityModels;
  props: DocumentAuthenticityProps;
  emits: DocumentAuthenticityEmits;
}

export interface DocumentAuthenticityModels {}

export interface DocumentAuthenticityProps {
  record: DocumentRecord;
  /** What the document holds, already counted (`27 stories in 5 chapters`). */
  content?: string;
  labels?: Partial<UseCaseReaderLabels>;
}

export type DocumentAuthenticityEmits = Record<string, never>;

export interface DocumentAuthenticitySlots {
  /** The code that opens the validation, drawn by the project (a QR code). */
  code?: (props: { record: DocumentRecord }) => unknown;
}
