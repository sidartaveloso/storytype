import type { ReaderItem } from '../reader-navigation/ReaderNavigation.types';

/**
 * ReaderGuide — the panel that explains the item in focus of a reader: the
 * way to the previous and the next item with the position, a small label,
 * the title, the explanation (which scrolls on its own) and a notice at the
 * foot. When the reader opens a detail (a term, a party, a source), the guide
 * shows a way back to the item.
 */
export interface ReaderGuideType {
  models: ReaderGuideModels;
  props: ReaderGuideProps;
  emits: ReaderGuideEmits;
}

export interface ReaderGuideModels {}

/** The texts of the guide. All of them default to English. */
export interface ReaderGuideLabels {
  /** The accessible name of the panel. Default `Guide`. */
  guide: string;
  previous: string;
  next: string;
  /** The close button, shown when `closable` (the guide as a sheet). Default `Close`. */
  close: string;
  /** The way back from a detail. Default `Back to the summary`. */
  back: string;
}

export interface ReaderGuideProps {
  /** The item in focus. Left out, the guide shows only its body. */
  item?: ReaderItem;
  /** The position of the item, from zero. */
  index?: number;
  /** How many items the reader has. Without it, no previous, next or position. */
  total?: number;
  /** A small label over the title (`In plain words`). */
  eyebrow?: string;
  /** A detail is open in place of the explanation: shows the way back. */
  detailOpen?: boolean;
  /** Shows the close button (the guide as a sheet on narrow screens). */
  closable?: boolean;
  labels?: Partial<ReaderGuideLabels>;
  /** The position text, from the current (from one) and the total. Default `2 of 5`. */
  formatPosition?: (current: number, total: number) => string;
}

export interface ReaderGuideEmits {
  (e: 'previous'): void;
  (e: 'next'): void;
  (e: 'close'): void;
  /** The way back from a detail was used. */
  (e: 'back'): void;
}

export interface ReaderGuideSlots {
  /** The explanation of the item (or the open detail). */
  default?: () => unknown;
  /** Replaces the title of the item. */
  title?: (props: { item: ReaderItem | undefined }) => unknown;
  /** The notice at the foot, which never scrolls away. */
  footer?: () => unknown;
}

export const DEFAULT_READER_GUIDE_LABELS: ReaderGuideLabels = {
  guide: 'Guide',
  previous: 'Previous',
  next: 'Next',
  close: 'Close',
  back: 'Back to the summary',
};
