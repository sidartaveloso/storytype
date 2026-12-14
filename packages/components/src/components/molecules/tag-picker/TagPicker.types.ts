/**
 * TagPicker — the box that opens at the cursor to choose a tag: a search field
 * with the list of what can go there. Typing filters, the arrows walk the
 * list, `Enter` or `Tab` uses the option and `Esc` closes. It is the combobox
 * with a list of the ARIA practices guide. The options come from outside; the
 * box knows nothing about what a tag means.
 */
export interface TagPickerType {
  models: TagPickerModels;
  props: TagPickerProps;
  emits: TagPickerEmits;
}

export interface TagPickerModels {}

/** One thing the box offers. */
export interface TagPickerOption {
  readonly id: string;
  readonly label: string;
  /** What shows beside the label: the format of the value, where it comes from. */
  readonly description?: string;
  /** The title of the group the option shows under. Options with no group come first, untitled. */
  readonly group?: string;
  /** Other names the option is found by. */
  readonly keywords?: readonly string[];
}

/** The texts of the box. All of them default to English (`TAG_PICKER_LABELS`). */
export interface TagPickerLabels {
  /** Accessible name of the field and of the list. */
  field: string;
  /** What the empty field shows. */
  placeholder: string;
  /** When nothing answers to what was typed. */
  empty: string;
  /** The key hints at the foot: "↑↓ choose · Tab or Enter use · Esc close". */
  choose: string;
  or: string;
  use: string;
  close: string;
  /** What a screen reader hears as the list changes. */
  count: (total: number) => string;
}

export const TAG_PICKER_LABELS: TagPickerLabels = {
  field: 'Tag',
  placeholder: 'Tag',
  empty: 'Nothing with that name.',
  choose: 'choose',
  or: 'or',
  use: 'use',
  close: 'close',
  count: total => (total === 0 ? 'No options.' : total === 1 ? '1 option.' : `${total} options.`),
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const TAG_PICKER_LABELS_PT_BR: TagPickerLabels = {
  field: 'Tag',
  placeholder: 'Tag',
  empty: 'Nada com esse nome.',
  choose: 'escolhe',
  or: 'ou',
  use: 'usa',
  close: 'fecha',
  count: total => (total === 0 ? 'Nenhuma opção.' : total === 1 ? '1 opção.' : `${total} opções.`),
};

export interface TagPickerProps {
  options: readonly TagPickerOption[];
  /** The id of the option that opens highlighted; without it, the first. */
  highlighted?: string | null;
  /** Why the last choice did not hold. */
  warning?: string | null;
  /** Takes the focus when it opens. Default `true`. */
  autofocus?: boolean;
  /** Shallow merge over `TAG_PICKER_LABELS`. */
  labels?: Partial<TagPickerLabels>;
}

export interface TagPickerEmits {
  /** `choose`: the person used an option. */
  (e: 'choose', id: string): void;
  /** `close`: the person left the box without choosing (`Esc`, `Shift+Tab` or the focus going away). */
  (e: 'close'): void;
}

export interface TagPickerSlots {}

/** What the box offers to whoever hosts it. */
export interface TagPickerExposed {
  focus: () => void;
}
