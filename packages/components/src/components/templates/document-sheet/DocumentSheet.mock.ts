import {
  DOCUMENT_SHEET_LABELS_PT_BR,
  type DocumentSheetEmits,
  type DocumentSheetModels,
  type DocumentSheetProps,
  type DocumentSheetType,
} from './DocumentSheet.types';

/** The sheet on its desk, as it opens. */
export const documentSheetMock: DocumentSheetProps = {
  desk: true,
  scroll: false,
};

/** Only the sheet, for a host that already has a background. */
export const documentSheetNoDeskMock: DocumentSheetProps = {
  ...documentSheetMock,
  desk: false,
};

/** The accessible name in Brazilian Portuguese. */
export const documentSheetPortugueseMock: DocumentSheetProps = {
  ...documentSheetMock,
  labels: DOCUMENT_SHEET_LABELS_PT_BR,
};

/** A made-up document to put on the sheet in stories and tests. */
export const DOCUMENT_SHEET_SAMPLE_TEXT = [
  'LANTERN KEEPERS OF THE NORTH PIER — MINUTES',
  'The keepers met at the boathouse on the first evening of the fishing season. Mara Voss took the chair and Tobias Reed kept the minutes.',
  'It was agreed that the north lantern is lit at dusk and put out at dawn, and that whoever lights it signs the book.',
  'Nothing else being raised, the meeting closed before the tide turned.',
].join('\n\n');

export const generateMockData = (): DocumentSheetType => {
  const props: DocumentSheetProps = { ...documentSheetMock };
  const models: DocumentSheetModels = {};
  const emits: DocumentSheetEmits = {};

  return { props, models, emits } satisfies DocumentSheetType as DocumentSheetType;
};
