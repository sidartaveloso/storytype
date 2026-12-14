/**
 * DocumentSheet — the sheet of a document editor on its desk: a page of
 * document width, centred, with square corners like paper, over a desk that
 * takes the whole width. The sheet grows with what is on it, so reading and
 * writing happen on the same page: the slot takes the text to read or the
 * editable area. It knows nothing about what goes on it.
 *
 * It is not `PrintSheet`: that one is a physical box in mm, of fixed height,
 * for what goes to paper as it is on screen.
 */
export interface DocumentSheetType {
  models: DocumentSheetModels;
  props: DocumentSheetProps;
  emits: DocumentSheetEmits;
}

export interface DocumentSheetModels {}

/** The texts of the sheet. They default to English (`DOCUMENT_SHEET_LABELS`). */
export interface DocumentSheetLabels {
  /** Accessible name of the sheet. */
  sheet: string;
}

export const DOCUMENT_SHEET_LABELS: DocumentSheetLabels = {
  sheet: 'Document',
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const DOCUMENT_SHEET_LABELS_PT_BR: DocumentSheetLabels = {
  sheet: 'Documento',
};

export interface DocumentSheetProps {
  /**
   * Draws the desk around the sheet: the background that takes the whole
   * width, with the sheet centred on it. `false` leaves only the sheet, for a
   * host that already has its own background. Default `true`.
   */
  desk?: boolean;
  /**
   * The desk scrolls and the sheet fills at least its height, as in a document
   * editor; the host gives the desk a height, and the desk takes the keyboard
   * focus, so a text that is only read scrolls by the keys. `false` lets the
   * page scroll.
   * Default `false`.
   */
  scroll?: boolean;
  /** Shallow merge over `DOCUMENT_SHEET_LABELS`. */
  labels?: Partial<DocumentSheetLabels>;
}

export type DocumentSheetEmits = Record<string, never>;

export interface DocumentSheetSlots {
  /** What goes on the sheet: the text to read or the editable area. */
  default?: () => unknown;
}
