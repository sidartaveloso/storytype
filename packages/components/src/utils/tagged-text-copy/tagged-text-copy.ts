import type { TaggedRange, TextSpan } from '../tagged-text/tagged-text.types';
import type {
  ClipboardContent,
  ClipboardRequest,
  CopiedTagStyle,
  TaggedClip,
  TaggedCopyRequest,
} from './tagged-text-copy.types';
import { TAGGED_COPY_FORMATS, TAGGED_TEXT_MIME } from './tagged-text-copy.types';

const NEUTRAL: CopiedTagStyle = { color: '#2c3f91' };

/**
 * The ranges that touch the stretch, cut to it and counted from its start. A
 * tag the copy cuts in half still goes, with the part that was copied.
 */
export function rangesInSpan(
  ranges: readonly TaggedRange[],
  span: TextSpan
): readonly TaggedRange[] {
  return ranges.flatMap(range => {
    const start = Math.max(range.start, span.start);
    const end = Math.min(range.end, span.end);
    return end > start ? [{ ...range, start: start - span.start, end: end - span.start }] : [];
  });
}

interface Boundary {
  readonly at: number;
  readonly range: TaggedRange;
  readonly opens: boolean;
}

/**
 * Walks the copied text with its tags as a tree: at the same place, what ends
 * closes before what starts opens, the inner tag closes first, and the outer
 * one (the longer) opens first. Ranges that cross keep the order of their start.
 */
function walk(
  text: string,
  ranges: readonly TaggedRange[],
  piece: (text: string) => string,
  open: (range: TaggedRange) => string,
  close: (range: TaggedRange) => string
): string {
  const boundaries: Boundary[] = ranges.flatMap(range => [
    { at: range.start, range, opens: true },
    { at: range.end, range, opens: false },
  ]);
  boundaries.sort((a, b) => {
    if (a.at !== b.at) return a.at - b.at;
    if (a.opens !== b.opens) return a.opens ? 1 : -1;
    const lengthA = a.range.end - a.range.start;
    const lengthB = b.range.end - b.range.start;
    // opening: longer first; closing: shorter (inner) first
    return a.opens ? lengthB - lengthA : lengthA - lengthB;
  });
  let out = '';
  let at = 0;
  for (const boundary of boundaries) {
    out += piece(text.slice(at, boundary.at));
    at = boundary.at;
    out += boundary.opens ? open(boundary.range) : close(boundary.range);
  }
  return out + piece(text.slice(at));
}

/**
 * A suggestion is not decided yet: what is read outside the editor (brackets,
 * HTML) carries only the marked tags. The `data` format carries both, each
 * with its status, for another editor to show the suggestion as one.
 */
const decidedIn = (request: TaggedCopyRequest): readonly TaggedRange[] =>
  rangesInSpan(request.ranges, request.span).filter(range => range.status !== 'suggested');

const labelOr = (request: TaggedCopyRequest) => (range: TaggedRange) =>
  request.labelOf?.(range) ?? range.type;

/** The copied text with each marked tag around its stretch: `[Person: Mara Voss]`. */
export function bracketedText(request: TaggedCopyRequest): string {
  const text = request.text.slice(request.span.start, request.span.end);
  const label = labelOr(request);
  return walk(
    text,
    decidedIn(request),
    piece => piece,
    range => `[${label(range)}: `,
    () => ']'
  );
}

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The copied text as HTML, each marked tag drawn as on the screen: a fill and
 * a full line, the name of the type in the `title`.
 */
export function htmlText(request: TaggedCopyRequest): string {
  const text = request.text.slice(request.span.start, request.span.end);
  const label = labelOr(request);
  const styleOf = (range: TaggedRange): CopiedTagStyle => request.styleOf?.(range) ?? NEUTRAL;
  const body = walk(
    text,
    decidedIn(request),
    piece => escapeHtml(piece).replace(/\n/g, '<br>'),
    range => {
      const style = styleOf(range);
      const css = `background:${style.background ?? `color-mix(in srgb, ${style.color} 14%, transparent)`};border-bottom:2px solid ${style.color}`;
      return `<mark title="${escapeHtml(label(range))}" data-type="${escapeHtml(range.type)}" style="${escapeHtml(`${css};color:inherit`)}">`;
    },
    () => '</mark>'
  );
  return `<div style="white-space:pre-wrap">${body}</div>`;
}

/** The `data` format: the copied text and its ranges, as JSON. */
export function dataClip(request: TaggedCopyRequest): string {
  const clip: TaggedClip = {
    text: request.text.slice(request.span.start, request.span.end),
    ranges: rangesInSpan(request.ranges, request.span),
  };
  return JSON.stringify(clip);
}

const isRange = (value: unknown): value is TaggedRange => {
  if (typeof value !== 'object' || value === null) return false;
  const range = value as Record<string, unknown>;
  return (
    typeof range.id === 'string' &&
    typeof range.type === 'string' &&
    typeof range.start === 'number' &&
    typeof range.end === 'number' &&
    range.end > range.start
  );
};

/** Reads the `data` format back; anything else gives `null`. */
export function parseDataClip(json: string): TaggedClip | null {
  try {
    const value: unknown = JSON.parse(json);
    if (typeof value !== 'object' || value === null) return null;
    const { text, ranges } = value as Record<string, unknown>;
    if (typeof text !== 'string' || !Array.isArray(ranges)) return null;
    return { text, ranges: ranges.filter(isRange).filter(range => range.end <= text.length) };
  } catch {
    return null;
  }
}

/**
 * Everything that goes to the clipboard for one copy. Without markers, only
 * the plain text. With them, `text/plain` takes the bracketed text (when that
 * format is on, else the plain text), and `html` and `data` go along when on:
 * the place it is pasted in takes the richest it understands.
 */
export function clipboardContent(request: ClipboardRequest): ClipboardContent {
  const plain = request.text.slice(request.span.start, request.span.end);
  if (!request.withMarkers) return { 'text/plain': plain };
  const formats = request.formats ?? TAGGED_COPY_FORMATS;
  return {
    'text/plain': formats.includes('bracketed') ? bracketedText(request) : plain,
    ...(formats.includes('html') ? { 'text/html': htmlText(request) } : {}),
    ...(formats.includes('data') ? { [TAGGED_TEXT_MIME]: dataClip(request) } : {}),
  };
}
