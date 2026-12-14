import type { TaggedRange, TextSpan } from '../tagged-text/tagged-text.types';

/**
 * How the tags go along when a stretch is copied with its markers.
 * - `bracketed`: plain text with each marked tag around its stretch,
 *   `[Person: Mara Voss]`; it pastes anywhere and anyone reads it.
 * - `html`: the drawing of each marked type (fill, line), for an editor of
 *   documents or an e-mail that takes formatting.
 * - `data`: the text and its ranges, suggestions included, for another tagged
 *   text editor to paste them back as they were.
 * A suggestion is not decided yet, so brackets and HTML leave it out.
 * Without markers, only the plain text goes.
 */
export type TaggedCopyFormat = 'bracketed' | 'html' | 'data';

export const TAGGED_COPY_FORMATS: readonly TaggedCopyFormat[] = ['bracketed', 'html', 'data'];

/** The clipboard type of the `data` format. */
export const TAGGED_TEXT_MIME = 'application/x-storytype-tagged-text+json';

/** How a range is drawn in the `html` format. */
export interface CopiedTagStyle {
  readonly color: string;
  readonly background?: string;
}

export interface TaggedCopyRequest {
  readonly text: string;
  readonly ranges: readonly TaggedRange[];
  /** The stretch being copied. */
  readonly span: TextSpan;
  /** The name of the type, as the screen says it. Default: the type itself. */
  readonly labelOf?: (range: TaggedRange) => string;
  /** The colours of the type, for `html`. Default: a neutral blue. */
  readonly styleOf?: (range: TaggedRange) => CopiedTagStyle;
}

/** What the `data` format carries: the text copied and its ranges, counted from its start. */
export interface TaggedClip {
  readonly text: string;
  readonly ranges: readonly TaggedRange[];
}

export interface ClipboardRequest extends TaggedCopyRequest {
  /** With the markers or as plain text. */
  readonly withMarkers: boolean;
  /** The formats that go along with the markers. Default: all of them. */
  readonly formats?: readonly TaggedCopyFormat[];
}

/** What goes to the clipboard: content by clipboard type (`text/plain`, `text/html`, …). */
export type ClipboardContent = Readonly<Record<string, string>>;
