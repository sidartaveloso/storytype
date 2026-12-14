import type { TaggedRange, TextSection } from '../../../utils/tagged-text';
import {
  TAG_PICKER_OPTIONS_MOCK,
  TAG_PICKER_OPTIONS_PT_BR_MOCK,
} from '../../molecules/tag-picker/TagPicker.mock';
import {
  TAGGED_TEXT_EDITOR_LABELS_PT_BR,
  type TaggedTextEditorEmits,
  type TaggedTextEditorModels,
  type TaggedTextEditorProps,
  type TaggedTextEditorType,
  type TagStyleMap,
} from './TaggedTextEditor.types';

/**
 * A made-up document: the minutes of an association of lantern keepers. The
 * people, the place and the dates do not exist.
 */
export const TAGGED_TEXT_SAMPLE = [
  'MINUTES OF THE SPRING MEETING',
  '',
  'Section 1 — Opening',
  'The Lantern Keepers of the North Pier met at the boathouse on 12 March. Mara Voss took the chair and Tobias Reed kept the minutes.',
  '',
  'Section 2 — The north lantern',
  'It was agreed that the north lantern is lit at dusk and put out at dawn, and that whoever lights it signs the book.',
  'The oil is bought within 30 days by Tobias Reed.',
  '',
  'Section 3 — Closing',
  'Nothing else being raised, the meeting closed before the tide turned.',
].join('\n');

/** The same minutes in Brazilian Portuguese. */
export const TAGGED_TEXT_SAMPLE_PT_BR = [
  'ATA DA REUNIÃO DE PRIMAVERA',
  '',
  'Seção 1 — Abertura',
  'Os Faroleiros do Cais Norte se reuniram na casa de barcos em 12 de março. Mara Voss presidiu a reunião e Tobias Reed lavrou a ata.',
  '',
  'Seção 2 — O farol do norte',
  'Ficou decidido que o farol do norte é aceso ao anoitecer e apagado ao amanhecer, e que quem acende assina o livro.',
  'O óleo é comprado em 30 dias por Tobias Reed.',
  '',
  'Seção 3 — Encerramento',
  'Nada mais havendo a tratar, a reunião foi encerrada antes de a maré virar.',
].join('\n');

/** How each type of tag of the sample is drawn. Never colour alone: the line changes too. */
export const TAG_STYLES_MOCK: TagStyleMap = {
  person: { color: '#1d4ed8', label: 'Person' },
  role: { color: '#7c3aed', stroke: 'dashed', label: 'Role' },
  date: { color: '#0f766e', label: 'Date' },
  deadline: { color: '#b45309', stroke: 'wavy', label: 'Deadline' },
  place: { color: '#be185d', stroke: 'dashed', label: 'Place' },
  decision: { color: '#475569', shape: 'block', label: 'Decision' },
};

/** The same drawing, with the names of the types in Brazilian Portuguese. */
export const TAG_STYLES_PT_BR_MOCK: TagStyleMap = {
  person: { ...TAG_STYLES_MOCK.person, color: '#1d4ed8', label: 'Pessoa' },
  role: { ...TAG_STYLES_MOCK.role, color: '#7c3aed', label: 'Função' },
  date: { ...TAG_STYLES_MOCK.date, color: '#0f766e', label: 'Data' },
  deadline: { ...TAG_STYLES_MOCK.deadline, color: '#b45309', label: 'Prazo' },
  place: { ...TAG_STYLES_MOCK.place, color: '#be185d', label: 'Lugar' },
  decision: { ...TAG_STYLES_MOCK.decision, color: '#475569', label: 'Decisão' },
};

/** What one tag of the sample covers: the stretch as written, and which time it shows up. */
interface SampleTag {
  readonly id: string;
  readonly type: string;
  readonly stretch: string;
  readonly occurrence?: number;
  readonly status?: 'suggested';
}

function rangesOf(text: string, tags: readonly SampleTag[]): readonly TaggedRange[] {
  return tags.map(({ id, type, stretch, occurrence = 1, status }): TaggedRange => {
    let start = -1;
    for (let found = 0; found < occurrence; found += 1) start = text.indexOf(stretch, start + 1);
    if (start < 0) throw new Error(`The sample has no "${stretch}"`);
    return {
      id,
      type,
      start,
      end: start + stretch.length,
      ...(status === undefined ? {} : { status }),
    };
  });
}

function sectionsOf(text: string, word: string): readonly TextSection[] {
  return text.split('\n').flatMap((line, index, lines): TextSection[] => {
    const number = new RegExp(`^${word} (\\d+)`).exec(line)?.[1];
    if (number === undefined) return [];
    const position = lines.slice(0, index).join('\n').length + (index === 0 ? 0 : 1);
    return [{ position, chip: `§${number}`, description: line, target: position + line.length }];
  });
}

/** Marked tags (full line), suggestions (dotted) and two blocks, one of each. */
export const TAGGED_RANGES_MOCK: readonly TaggedRange[] = rangesOf(TAGGED_TEXT_SAMPLE, [
  { id: 'place-1', type: 'place', stretch: 'the boathouse' },
  { id: 'date-1', type: 'date', stretch: '12 March' },
  { id: 'person-1', type: 'person', stretch: 'Mara Voss' },
  { id: 'role-1', type: 'role', stretch: 'the chair' },
  { id: 'person-2', type: 'person', stretch: 'Tobias Reed' },
  {
    id: 'decision-1',
    type: 'decision',
    stretch:
      'It was agreed that the north lantern is lit at dusk and put out at dawn, and that whoever lights it signs the book.',
  },
  {
    id: 'decision-2',
    type: 'decision',
    stretch: 'The oil is bought within 30 days by Tobias Reed.',
    status: 'suggested',
  },
  { id: 'deadline-1', type: 'deadline', stretch: 'within 30 days', status: 'suggested' },
  { id: 'person-3', type: 'person', stretch: 'Tobias Reed', occurrence: 2, status: 'suggested' },
]);

export const TAGGED_RANGES_PT_BR_MOCK: readonly TaggedRange[] = rangesOf(TAGGED_TEXT_SAMPLE_PT_BR, [
  { id: 'place-1', type: 'place', stretch: 'na casa de barcos' },
  { id: 'date-1', type: 'date', stretch: '12 de março' },
  { id: 'person-1', type: 'person', stretch: 'Mara Voss' },
  { id: 'role-1', type: 'role', stretch: 'presidiu' },
  { id: 'person-2', type: 'person', stretch: 'Tobias Reed' },
  {
    id: 'decision-1',
    type: 'decision',
    stretch:
      'Ficou decidido que o farol do norte é aceso ao anoitecer e apagado ao amanhecer, e que quem acende assina o livro.',
  },
  {
    id: 'decision-2',
    type: 'decision',
    stretch: 'O óleo é comprado em 30 dias por Tobias Reed.',
    status: 'suggested',
  },
  { id: 'deadline-1', type: 'deadline', stretch: 'em 30 dias', status: 'suggested' },
  { id: 'person-3', type: 'person', stretch: 'Tobias Reed', occurrence: 2, status: 'suggested' },
]);

export const TEXT_SECTIONS_MOCK: readonly TextSection[] = sectionsOf(TAGGED_TEXT_SAMPLE, 'Section');

export const TEXT_SECTIONS_PT_BR_MOCK: readonly TextSection[] = sectionsOf(
  TAGGED_TEXT_SAMPLE_PT_BR,
  'Seção'
);

/** Where a stretch of the sample starts and ends, for stories and tests to point at. */
export function stretchOf(text: string, stretch: string): { start: number; end: number } {
  const start = text.indexOf(stretch);
  if (start < 0) throw new Error(`The text has no "${stretch}"`);
  return { start, end: start + stretch.length };
}

/** The minutes with their tags, the gutter by paragraph and the chips of the sections. */
export const taggedTextEditorMock: TaggedTextEditorProps = {
  text: TAGGED_TEXT_SAMPLE,
  ranges: TAGGED_RANGES_MOCK,
  tagStyles: TAG_STYLES_MOCK,
  tagOptions: TAG_PICKER_OPTIONS_MOCK,
  sections: TEXT_SECTIONS_MOCK,
  gutter: 'paragraphs',
  lang: 'en',
};

/** A sheet still blank. */
export const taggedTextEditorEmptyMock: TaggedTextEditorProps = {
  text: '',
  tagStyles: TAG_STYLES_MOCK,
  tagOptions: TAG_PICKER_OPTIONS_MOCK,
  lang: 'en',
};

/** Numbered by line, as the text breaks on the sheet. */
export const taggedTextEditorLinesMock: TaggedTextEditorProps = {
  ...taggedTextEditorMock,
  gutter: 'lines',
};

/** With no gutter. */
export const taggedTextEditorNoGutterMock: TaggedTextEditorProps = {
  ...taggedTextEditorMock,
  gutter: 'none',
};

/** To read and to walk, not to change. */
export const taggedTextEditorReadonlyMock: TaggedTextEditorProps = {
  ...taggedTextEditorMock,
  readonly: true,
};

/** The document, the types and every text in Brazilian Portuguese. */
export const taggedTextEditorPortugueseMock: TaggedTextEditorProps = {
  text: TAGGED_TEXT_SAMPLE_PT_BR,
  ranges: TAGGED_RANGES_PT_BR_MOCK,
  tagStyles: TAG_STYLES_PT_BR_MOCK,
  tagOptions: TAG_PICKER_OPTIONS_PT_BR_MOCK,
  sections: TEXT_SECTIONS_PT_BR_MOCK,
  gutter: 'paragraphs',
  lang: 'pt-BR',
  labels: TAGGED_TEXT_EDITOR_LABELS_PT_BR,
};

export const generateMockData = (): TaggedTextEditorType => {
  const props: TaggedTextEditorProps = { ...taggedTextEditorMock };
  const models: TaggedTextEditorModels = { text: props.text };
  const emits: TaggedTextEditorEmits = {} as TaggedTextEditorEmits;

  return { props, models, emits } satisfies TaggedTextEditorType as TaggedTextEditorType;
};
