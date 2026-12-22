import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type { DocumentRecord } from '../../../utils/use-case-view/use-case-view.types';

/**
 * DocumentCover — the cover of a document: what kind of document it is, the
 * title, a paragraph, and the registration that makes the version unique
 * (identifier, validation key, the day and who answers for it). With no
 * registration, the cover says the document is a draft.
 */
export interface DocumentCoverType {
  models: DocumentCoverModels;
  props: DocumentCoverProps;
  emits: DocumentCoverEmits;
}

export interface DocumentCoverModels {}

export interface DocumentCoverProps {
  title: string;
  lead?: string;
  /** What the document holds, already counted (`27 stories in 5 chapters`). */
  content?: string;
  /** Left out, a draft. */
  record?: DocumentRecord;
  labels?: Partial<UseCaseReaderLabels>;
}

export type DocumentCoverEmits = Record<string, never>;
