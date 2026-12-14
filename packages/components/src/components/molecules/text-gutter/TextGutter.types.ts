import type { GutterMark, TextSection } from '../../../utils/tagged-text';

/**
 * TextGutter — the gutter at the left of a text: the number of each paragraph
 * or of each line and, where a section starts, a chip in the place of the
 * number that takes the reader there. The marks say where they are in
 * characters; whoever draws the text says at what height each one fell
 * (`tops`), because only the text knows where its lines break.
 */
export interface TextGutterType {
  models: TextGutterModels;
  props: TextGutterProps;
  emits: TextGutterEmits;
}

export interface TextGutterModels {}

/**
 * What the gutter numbers. `paragraphs`: one number per written paragraph (a
 * blank line does not count). `lines`: one number per line of the text as it
 * breaks on the sheet, which changes with the width. In both, the chip of a
 * section sits where the section starts.
 */
export type TextGutterNumbering = 'paragraphs' | 'lines';

/** The texts of the gutter. They default to English (`TEXT_GUTTER_LABELS`). */
export interface TextGutterLabels {
  /** Accessible name of the list of sections. */
  sections: string;
  /** Accessible name of a chip, from the description of its section. */
  goTo: (description: string) => string;
}

export const TEXT_GUTTER_LABELS: TextGutterLabels = {
  sections: 'Sections',
  goTo: description => `Go to ${description}`,
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const TEXT_GUTTER_LABELS_PT_BR: TextGutterLabels = {
  sections: 'Seções',
  goTo: description => `Ir para ${description}`,
};

export interface TextGutterProps {
  /** The paragraphs of the text, as `paragraphMarks` gives them. */
  marks: readonly GutterMark[];
  /**
   * The height of each mark: the middle of the first line of its paragraph, in
   * px from the top of the gutter, by the position of the mark. A mark with no
   * height is not drawn.
   */
  tops: Readonly<Record<number, number>>;
  /** Default `paragraphs`. */
  numbering?: TextGutterNumbering;
  /** With `lines`: how many lines the text takes as it breaks. */
  lineCount?: number;
  /** With `lines`: the height of one line, in px. */
  lineHeight?: number;
  /** The chips take the keyboard focus. Default `true`. */
  focusable?: boolean;
  /** Shallow merge over `TEXT_GUTTER_LABELS`. */
  labels?: Partial<TextGutterLabels>;
}

export interface TextGutterEmits {
  /** `go`: the person used the chip of a section. */
  (e: 'go', section: TextSection): void;
}

export interface TextGutterSlots {}
