/**
 * ReaderNavigation — the list of the items of a reader (sections, clauses,
 * chapters, lines): a number, the title and a subtitle. The item in focus
 * stands out and is kept in view inside the list. A click asks the reader
 * to go to an item.
 */
export interface ReaderNavigationType {
  models: ReaderNavigationModels;
  props: ReaderNavigationProps;
  emits: ReaderNavigationEmits;
}

export interface ReaderNavigationModels {}

/**
 * An item of a reader: what the navigation lists, the guide explains and the
 * content shows. Only `id` and `title` are required.
 */
export interface ReaderItem {
  /** Unique in the reader; also the anchor in the address. */
  readonly id: string;
  /** The title, as the navigation and the guide show it. */
  readonly title: string;
  /** A second line under the title (the formal name, a date, a speaker). */
  readonly subtitle?: string;
  /** The number shown in the badge. Default: the position, from 1. `false` hides it. */
  readonly number?: string | number | false;
  /** Where the item starts in a recording, in seconds (the `audio` format). */
  readonly start?: number;
}

/** The texts of the navigation. All of them default to English. */
export interface ReaderNavigationLabels {
  /** The accessible name of the list. Default `Contents`. */
  navigation: string;
}

export interface ReaderNavigationProps {
  items: readonly ReaderItem[];
  /** The id of the item in focus. */
  current?: string;
  /** A heading over the list (`Clauses`, `Chapters`). Left out, no heading. */
  heading?: string;
  labels?: Partial<ReaderNavigationLabels>;
}

/** `select`: the person picked an item; its id. */
export type ReaderNavigationEmits = (e: 'select', id: string) => void;

export interface ReaderNavigationSlots {
  /** Something before the list (a summary block, a cover link). */
  before?: () => unknown;
  /** How an item reads inside its button. Default: the title and the subtitle. */
  item?: (props: { item: ReaderItem; index: number; current: boolean }) => unknown;
  /** Something after the list (the parties, the people involved). */
  after?: () => unknown;
}

export const DEFAULT_READER_NAVIGATION_LABELS: ReaderNavigationLabels = {
  navigation: 'Contents',
};
