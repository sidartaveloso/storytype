import type {
  AudioTranscriptPlayerLabels,
  TranscriptLine,
} from '../../molecules/audio-transcript-player/AudioTranscriptPlayer.types';
import type { ReaderItem } from '../../molecules/reader-navigation/ReaderNavigation.types';

export type { ReaderItem } from '../../molecules/reader-navigation/ReaderNavigation.types';

/**
 * ContentReader — a reading screen without a domain: the navigation of the
 * items on the left, the content in the middle, and on the right a guide
 * that explains the item in focus; on top, the reading switches and the
 * actions of the project. The format says how the middle is shown; the same
 * items, guide and switches serve every format.
 */
export interface ContentReaderType {
  models: ContentReaderModels;
  props: ContentReaderProps;
  emits: ContentReaderEmits;
}

/** The states the screen shares with whoever uses it (`v-model:<name>`). */
export interface ContentReaderModels {
  /** The id of the item in focus. */
  focused: string | undefined;
  /** The navigation on the left is shown. */
  navigationVisible: boolean;
  /** The guide on the right is shown. */
  guideVisible: boolean;
  /** The marked terms show their simple version. */
  simpleReading: boolean;
}

export const CONTENT_READER_FORMATS = ['scroll', 'sheets', 'audio', 'stage'] as const;

/**
 * How the middle is shown.
 *
 * - `scroll`: the items in one column, one after the other (the `item` slot).
 * - `sheets`: paper sheets on a desk (the `sheet` slot, once per sheet, and the
 *   optional `cover`), scaled down to fit and printed one per page. The project
 *   paginates; the reader shows. Anchors inside the sheets carry
 *   `data-reader-item="<id>"`.
 * - `audio`: the player and the transcript (`audio`). The items are the parts
 *   of the recording, each with its `start`; the focus follows the audio.
 * - `stage`: the project draws the middle (the `stage` slot): a book, a grid of
 *   frames. The reader gives the frame around it.
 */
export type ContentReaderFormat = (typeof CONTENT_READER_FORMATS)[number];

export const CONTENT_READER_SCROLL_MODES = ['page', 'areas'] as const;

/**
 * Who scrolls. `page`: the window, with the navigation and the guide stuck
 * beside the content. `areas`: on wide screens, the navigation, the content
 * and the guide each scroll on their own and the window stays still.
 */
export type ContentReaderScrollMode = (typeof CONTENT_READER_SCROLL_MODES)[number];

export const CONTENT_READER_CONDUCTORS = ['reading', 'playback'] as const;

/**
 * Who moves the focus. `reading`: the reader, by scrolling, clicking and the
 * arrows of the guide. `playback`: something that plays (the audio, or the
 * project through `v-model:focused`); scrolling does not move it.
 */
export type ContentReaderConductor = (typeof CONTENT_READER_CONDUCTORS)[number];

export const CONTENT_READER_MOBILE_GUIDES = ['inline', 'sheet'] as const;

/**
 * Where the guide goes on narrow screens. `inline`: right under the item in
 * focus (in the `scroll` format; the others fall back to `sheet`). `sheet`: a
 * sheet from the bottom, opened by the guide button or a tap on an item.
 */
export type ContentReaderMobileGuide = (typeof CONTENT_READER_MOBILE_GUIDES)[number];

/** What moved the focus, for the `focus` event. */
export type ContentReaderFocusCause =
  | 'reading'
  | 'navigation'
  | 'guide'
  | 'content'
  | 'address'
  | 'playback';

/** The recording of the `audio` format. */
export interface ContentReaderAudio {
  readonly src: string;
  readonly lines: readonly TranscriptLine[];
}

/** The texts of the reader. All of them default to English. */
export interface ContentReaderLabels {
  /** The navigation, and the button that opens it on narrow screens. Default `Contents`. */
  contents: string;
  /** The close button of the navigation drawer. Default `Close contents`. */
  closeContents: string;
  /** The guide switch. Default `Guide`. */
  guideSwitch: string;
  /** The navigation switch. Default `Navigation`. */
  navigationSwitch: string;
  /** The simple reading switch. Default `Read in plain words`. */
  simpleReading: string;
  /** The guide panel, for assistive technology. Default `Guide`. */
  guide: string;
  /** The button that opens the guide as a sheet. Default `Explain this part`. */
  openGuide: string;
  previous: string;
  next: string;
  close: string;
  /** The way back from a detail open in the guide. Default `Back to the summary`. */
  back: string;
  /** The footer of a sheet, from its number and the total. Default `Sheet 2 of 5`. */
  sheetPosition: (current: number, total: number) => string;
  /** The position in the guide. Default `2 of 5`. */
  guidePosition: (current: number, total: number) => string;
}

export interface ContentReaderProps {
  items: readonly ReaderItem[];
  /** Default `scroll`. */
  format?: ContentReaderFormat;
  /** The item in focus (`v-model:focused`). Left out, the first item. */
  focused?: string;
  /** Default `true` (`v-model:navigationVisible`). */
  navigationVisible?: boolean;
  /** Default `true` (`v-model:guideVisible`). */
  guideVisible?: boolean;
  /** Default `false` (`v-model:simpleReading`). */
  simpleReading?: boolean;
  /** The content has simple versions: shows the simple reading switch. Default `false`. */
  simpleReadingAvailable?: boolean;
  /** Shows the guide switch. Default `true`. */
  guideSwitch?: boolean;
  /** Shows the navigation switch (wide screens; narrow ones use the drawer). Default `false`. */
  navigationSwitch?: boolean;
  /** Default `page`. */
  scrollMode?: ContentReaderScrollMode;
  /** Default `reading`; the `audio` format always follows the playback. */
  conductor?: ContentReaderConductor;
  /** Default `inline`. */
  mobileGuide?: ContentReaderMobileGuide;
  /** How many sheets the `sheets` format has. */
  sheets?: number;
  /** The recording of the `audio` format. */
  audio?: ContentReaderAudio;
  /** A heading over the navigation list (`Clauses`). */
  navigationHeading?: string;
  /** The small label over the title in the guide (`In plain words`). */
  guideEyebrow?: string;
  /** A detail is open in the guide: shows the way back (emits `guideBack`). */
  guideDetailOpen?: boolean;
  /**
   * Keeps the item, the guide, the simple reading and the point of the audio
   * in the address (`#<item>&guide=0&simple=1&t=42`) and restores them on open.
   * Default `false`.
   */
  syncAddress?: boolean;
  /** Where the reading line sits, as a share of the height under the top. Default 0.35. */
  readingLine?: number;
  labels?: Partial<ContentReaderLabels>;
  /** The texts of the audio player. */
  audioLabels?: Partial<AudioTranscriptPlayerLabels>;
}

export interface ContentReaderEmits {
  (e: 'update:focused', id: string | undefined): void;
  (e: 'update:navigationVisible', visible: boolean): void;
  (e: 'update:guideVisible', visible: boolean): void;
  (e: 'update:simpleReading', on: boolean): void;
  /** The focus moved, and why (for measurement). */
  (e: 'focus', id: string, cause: ContentReaderFocusCause): void;
  /** The way back from a detail in the guide was used. */
  (e: 'guideBack'): void;
}

export interface ContentReaderSlots {
  /** A bar over everything (the brand, the title of the document, a way back). */
  header?: () => unknown;
  /** The start of the toolbar, before the switches (who reads, a date). */
  'toolbar-start'?: () => unknown;
  /** The end of the toolbar: the actions of the project. */
  'toolbar-end'?: () => unknown;
  'navigation-before'?: () => unknown;
  'navigation-item'?: (props: { item: ReaderItem; index: number; current: boolean }) => unknown;
  'navigation-after'?: () => unknown;
  /** An item of the `scroll` format. */
  item?: (props: { item: ReaderItem; index: number; focused: boolean }) => unknown;
  'content-before'?: () => unknown;
  'content-after'?: () => unknown;
  /** The cover of the `sheets` format, outside the numbering. */
  cover?: () => unknown;
  /** A sheet of the `sheets` format, from zero. */
  sheet?: (props: { index: number }) => unknown;
  /** The middle of the `stage` format. */
  stage?: (props: { focused: string | undefined }) => unknown;
  /** A line of the transcript of the `audio` format. */
  'transcript-line'?: (props: { line: TranscriptLine; current: boolean; said: boolean }) => unknown;
  /** The explanation of the item in focus. */
  guide?: (props: { item: ReaderItem | undefined; index: number }) => unknown;
  'guide-title'?: (props: { item: ReaderItem | undefined }) => unknown;
  /** The notice at the foot of the guide. */
  'guide-footer'?: () => unknown;
}

/** What the reader offers to the component around it. */
export interface ContentReaderExposed {
  /** Takes the reader to an item: focus, scroll and, in the audio, the point where it starts. */
  goTo(id: string): void;
}

export const DEFAULT_CONTENT_READER_LABELS: ContentReaderLabels = {
  contents: 'Contents',
  closeContents: 'Close contents',
  guideSwitch: 'Guide',
  navigationSwitch: 'Navigation',
  simpleReading: 'Read in plain words',
  guide: 'Guide',
  openGuide: 'Explain this part',
  previous: 'Previous',
  next: 'Next',
  close: 'Close',
  back: 'Back to the summary',
  sheetPosition: (current, total) => `Sheet ${current} of ${total}`,
  guidePosition: (current, total) => `${current} of ${total}`,
};

/** The width of a sheet on screen before it is scaled down: an A4 at 96 dpi, in px. */
export const CONTENT_READER_SHEET_WIDTH = 794;
