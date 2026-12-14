import {
  TAG_PICKER_LABELS_PT_BR,
  type TagPickerEmits,
  type TagPickerModels,
  type TagPickerOption,
  type TagPickerProps,
  type TagPickerType,
} from './TagPicker.types';

/** What the minutes of a made-up association can tag. */
export const TAG_PICKER_OPTIONS_MOCK: readonly TagPickerOption[] = [
  {
    id: 'person',
    label: 'Person',
    description: 'a name',
    group: 'Who',
    keywords: ['member', 'keeper'],
  },
  { id: 'role', label: 'Role', description: 'chair, secretary', group: 'Who' },
  { id: 'date', label: 'Date', description: '12 March', group: 'When', keywords: ['day'] },
  { id: 'deadline', label: 'Deadline', description: 'within 30 days', group: 'When' },
  { id: 'place', label: 'Place', description: 'a named place', group: 'Where' },
  {
    id: 'decision',
    label: 'Decision',
    description: 'a whole paragraph',
    group: 'What',
    keywords: ['agreed', 'resolution'],
  },
];

/** The same options in Brazilian Portuguese. */
export const TAG_PICKER_OPTIONS_PT_BR_MOCK: readonly TagPickerOption[] = [
  {
    id: 'person',
    label: 'Pessoa',
    description: 'um nome',
    group: 'Quem',
    keywords: ['sócio', 'faroleiro'],
  },
  { id: 'role', label: 'Função', description: 'presidente, secretário', group: 'Quem' },
  { id: 'date', label: 'Data', description: '12 de março', group: 'Quando', keywords: ['dia'] },
  { id: 'deadline', label: 'Prazo', description: 'em 30 dias', group: 'Quando' },
  { id: 'place', label: 'Lugar', description: 'um lugar com nome', group: 'Onde' },
  {
    id: 'decision',
    label: 'Decisão',
    description: 'um parágrafo inteiro',
    group: 'O quê',
    keywords: ['deliberação', 'resolução'],
  },
];

/** The box as it opens: every option, the first one highlighted. */
export const tagPickerMock: TagPickerProps = {
  options: TAG_PICKER_OPTIONS_MOCK,
};

/** It opens on the option the host points at. */
export const tagPickerHighlightedMock: TagPickerProps = {
  ...tagPickerMock,
  highlighted: 'deadline',
};

/** The last choice did not hold, and the box says why. */
export const tagPickerWarningMock: TagPickerProps = {
  ...tagPickerMock,
  highlighted: 'date',
  warning: '"next week" is not a date.',
};

/** A flat list: no groups, no descriptions. */
export const tagPickerFlatMock: TagPickerProps = {
  options: TAG_PICKER_OPTIONS_MOCK.map(({ id, label }) => ({ id, label })),
};

/** Every text in Brazilian Portuguese. */
export const tagPickerPortugueseMock: TagPickerProps = {
  options: TAG_PICKER_OPTIONS_PT_BR_MOCK,
  labels: TAG_PICKER_LABELS_PT_BR,
};

export const generateMockData = (): TagPickerType => {
  const props: TagPickerProps = { ...tagPickerMock };
  const models: TagPickerModels = {};
  const emits: TagPickerEmits = {} as TagPickerEmits;

  return { props, models, emits } satisfies TagPickerType as TagPickerType;
};
