import { type GutterMark, paragraphMarks, type TextSection } from '../../../utils/tagged-text';
import {
  TEXT_GUTTER_LABELS_PT_BR,
  type TextGutterEmits,
  type TextGutterModels,
  type TextGutterProps,
  type TextGutterType,
} from './TextGutter.types';

/** A made-up document: the minutes of an association of lantern keepers. */
export const TEXT_GUTTER_SAMPLE_TEXT = [
  'MINUTES OF THE SPRING MEETING',
  '',
  'Section 1 — Opening',
  'The keepers met at the boathouse at dusk.',
  'Mara Voss took the chair.',
  '',
  'Section 2 — The north lantern',
  'It is lit at dusk and put out at dawn.',
  'Whoever lights it signs the book.',
  '',
  'Section 3 — Closing',
  'The meeting closed before the tide turned.',
].join('\n');

const startOf = (line: string): number => TEXT_GUTTER_SAMPLE_TEXT.indexOf(line);

/** Where each section of the sample starts. */
export const TEXT_GUTTER_SECTIONS_MOCK: readonly TextSection[] = [
  { position: startOf('Section 1'), chip: '§1', description: 'Section 1 — Opening' },
  { position: startOf('Section 2'), chip: '§2', description: 'Section 2 — The north lantern' },
  { position: startOf('Section 3'), chip: '§3', description: 'Section 3 — Closing' },
];

export const TEXT_GUTTER_MARKS_MOCK: readonly GutterMark[] = paragraphMarks(
  TEXT_GUTTER_SAMPLE_TEXT,
  TEXT_GUTTER_SECTIONS_MOCK
);

/** The line height the mocks and stories draw the sample with, in px. */
export const TEXT_GUTTER_LINE_HEIGHT_MOCK = 27;

/**
 * The height of each mark when no line of the text wraps: the middle of the
 * line the paragraph is on. A real text is measured by whoever draws it.
 */
export function topsOfUnwrappedText(
  text: string,
  marks: readonly GutterMark[],
  lineHeight: number
): Readonly<Record<number, number>> {
  const tops: Record<number, number> = {};
  for (const mark of marks) {
    const line = text.slice(0, mark.position).split('\n').length - 1;
    tops[mark.position] = line * lineHeight + lineHeight / 2;
  }
  return tops;
}

/** Numbered by paragraph, with the chip of each section in the place of its number. */
export const textGutterMock: TextGutterProps = {
  marks: TEXT_GUTTER_MARKS_MOCK,
  tops: topsOfUnwrappedText(
    TEXT_GUTTER_SAMPLE_TEXT,
    TEXT_GUTTER_MARKS_MOCK,
    TEXT_GUTTER_LINE_HEIGHT_MOCK
  ),
  numbering: 'paragraphs',
};

/** Numbered by line: every line counts, the blank ones included. */
export const textGutterLinesMock: TextGutterProps = {
  ...textGutterMock,
  numbering: 'lines',
  lineCount: TEXT_GUTTER_SAMPLE_TEXT.split('\n').length,
  lineHeight: TEXT_GUTTER_LINE_HEIGHT_MOCK,
};

/** A text with no sections: only numbers. */
export const textGutterNoSectionsMock: TextGutterProps = {
  ...textGutterMock,
  marks: paragraphMarks(TEXT_GUTTER_SAMPLE_TEXT),
};

/** Every text in Brazilian Portuguese. */
export const textGutterPortugueseMock: TextGutterProps = {
  ...textGutterMock,
  labels: TEXT_GUTTER_LABELS_PT_BR,
};

export const generateMockData = (): TextGutterType => {
  const props: TextGutterProps = { ...textGutterMock };
  const models: TextGutterModels = {};
  const emits: TextGutterEmits = {} as TextGutterEmits;

  return { props, models, emits } satisfies TextGutterType as TextGutterType;
};
