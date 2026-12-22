import type { PrintMode } from '../../../composables/use-print-mode/use-print-mode.types';
import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';

/**
 * DocumentToolbar — the bar over a document shown in sheets: the format of
 * the sheet, the title, how many sheets and what else matters (the version,
 * that it is registered), the switch between colour and black and white, and
 * the print button.
 */
export interface DocumentToolbarType {
  models: DocumentToolbarModels;
  props: DocumentToolbarProps;
  emits: DocumentToolbarEmits;
}

/** The state the bar shares with whoever uses it (`v-model:printMode`). */
export interface DocumentToolbarModels {
  printMode: PrintMode;
}

export interface DocumentToolbarProps {
  title: string;
  sheets: number;
  /** What goes after the count of sheets (`version 1`, `registered`). */
  details?: readonly string[];
  /** Default `color` (`v-model:printMode`). */
  printMode?: PrintMode;
  labels?: Partial<UseCaseReaderLabels>;
}

export interface DocumentToolbarEmits {
  (e: 'update:printMode', mode: PrintMode): void;
  /** The person asked to print. */
  (e: 'print'): void;
}
