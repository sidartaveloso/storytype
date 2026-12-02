import type { PrintMode } from '../../../composables/use-print-mode/use-print-mode.types';
import type {
  CellGeometry,
  PaperSize,
  SheetClassNames,
  SheetGrid,
} from '../../../utils/print-geometry/print-geometry.types';

/**
 * PrintSheetGrid — N printable items on paper, for a print shop: as many
 * cells as fit on a page (art + bleed + a frame with the crop marks), on as
 * many pages as needed, with the `@page` rule. The geometry is
 * `utils/print-geometry`; where the items come from is the caller's business.
 *
 * `PrintSheet` is one item with its bleed and marks; this is the paper that
 * holds many of them.
 */
export interface PrintSheetGridType {
  models: PrintSheetGridModels;
  props: PrintSheetGridProps;
  emits: PrintSheetGridEmits;
}

export interface PrintSheetGridModels {}

/**
 * What fills one cell.
 * - `fragment`: the item's printable markup (an `<article>` and its `<style>`,
 *   not a whole document), inlined — the sheet stays ONE document: one
 *   `@page`, one print job. Its CSS is adopted once per distinct stylesheet.
 *   An empty `html` (still loading, or failed) leaves the cell blank.
 * - `frame`: the item's own page in an `<iframe>`, for any same-origin URL. The
 *   page must draw itself at the size asked for; its own `@page` is ignored.
 * - `none`: nothing to print — the cell shows `labels.empty`.
 */
export type PrintCellSource =
  | { kind: 'fragment'; html: string }
  | { kind: 'frame'; url: string }
  | { kind: 'none' };

/** One cell of the sheet. Copies of an item are cells with the same source. */
export interface PrintSheetGridCell {
  /** Unique in the sheet (copies included): the cell's `key`. */
  key: string;
  source: PrintCellSource;
}

/** The texts of the sheet. All of them default to English. */
export interface PrintSheetGridLabels {
  /** An empty cell (`kind: 'none'`). */
  empty: string;
  /** The title of each iframe, for assistive technology. */
  frameTitle: string;
  /** Shown instead of the sheet when not even one cell fits on the paper. */
  doesNotFit: string;
}

export interface PrintSheetGridProps {
  /** The paper, in mm, with its unprintable margin. `PAPERS.a4`, `resolvePaper('a3')`… */
  paper: PaperSize;
  /** Each cell: art, bleed, and the frame that holds the crop marks. */
  cell: CellGeometry;
  /** The cells, in order. Paginated by how many fit on a page. */
  cells: readonly PrintSheetGridCell[];
  /** Draws the crop marks in each cell's frame. Default `true`. */
  cropMarks?: boolean;
  /** At most this many columns per page. Default: as many as fit. */
  maxColumns?: number;
  /** `'bw'` turns the `--storytype-print-*` colours grey. Default `'color'`. */
  printMode?: PrintMode;
  /** The texts. */
  labels?: Partial<PrintSheetGridLabels>;
}

/** How the cells were laid out, or why they could not be. */
export type PrintSheetGridLayout =
  | { status: 'ready'; grid: SheetGrid; pageCount: number }
  | { status: 'does-not-fit'; message: string };

export interface PrintSheetGridEmits {
  /** Every time the layout changes — the page count, for a toolbar. */
  (e: 'layout', layout: PrintSheetGridLayout): void;
}

export interface PrintSheetGridSlots {
  /** Draws a cell's content instead of the built-in fragment / iframe / empty. */
  content(props: { cell: PrintSheetGridCell; index: number }): unknown;
}

export const DEFAULT_PRINT_SHEET_GRID_LABELS: PrintSheetGridLabels = {
  empty: 'Nothing to print',
  frameTitle: 'Printable item',
  doesNotFit: 'The item does not fit on this paper.',
};

/** The global class names of the sheet — global because `sheetCss` styles them. */
export const PRINT_SHEET_GRID_CLASS_NAMES: SheetClassNames = {
  page: 'storytype-print-page',
  grid: 'storytype-print-grid',
  cell: 'storytype-print-cell',
  mark: 'storytype-print-cell__mark',
};
