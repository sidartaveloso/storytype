/** The ways a page can be printed: in colour, or in black and white. */
export const PRINT_MODES = ['color', 'bw'] as const;

export type PrintMode = (typeof PRINT_MODES)[number];

/** The class that turns the print colours grey — `''` in colour. */
export const PRINT_MODE_BW_CLASS = 'storytype-print-bw';

export type PrintModeClass = typeof PRINT_MODE_BW_CLASS | '';

export interface UsePrintModeOptions {
  /** `localStorage` key of the saved preference. Default `storytype-print-mode`. */
  storageKey?: string;
}

/** Reactive: read the getters in a template or a `computed` and they follow `setPrintMode`. */
export interface UsePrintMode {
  readonly printMode: PrintMode;
  readonly isBlackAndWhite: boolean;
  /** `storytype-print-bw` in black and white, `''` in colour — for `:class`. */
  readonly printModeClass: PrintModeClass;
  /** Changes the mode and saves it as the viewer's preference. */
  setPrintMode: (mode: PrintMode) => void;
  /** Opens the browser print dialog. */
  print: () => void;
}
