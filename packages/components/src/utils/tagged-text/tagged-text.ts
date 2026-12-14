import type {
  EditedText,
  GutterMark,
  MovedSpan,
  MoveSpanOptions,
  SegmentTextRequest,
  TextEdit,
  TextSection,
  TextSegment,
  TextSpan,
} from './tagged-text.types';

/**
 * Cuts the text into the pieces a drawing layer paints: every span starts and
 * ends at a cut, and every anchor falls at the start of a piece, so the screen
 * can measure where to put what opens there. The pieces, joined, are the whole
 * text; a last empty piece carries the anchors at the very end.
 */
export function segmentText<S extends TextSpan>({
  text,
  spans,
  anchors = [],
}: SegmentTextRequest<S>): readonly TextSegment<S>[] {
  const inside = (position: number): number => Math.max(0, Math.min(text.length, position));
  const cuts = [
    ...new Set([
      0,
      text.length,
      ...spans.flatMap(span => [inside(span.start), inside(span.end)]),
      ...anchors.map(anchor => inside(anchor.position)),
    ]),
  ].sort((a, b) => a - b);
  const anchorsAt = (position: number): readonly string[] =>
    anchors.filter(anchor => inside(anchor.position) === position).map(anchor => anchor.name);

  const segments = cuts.slice(0, -1).map((start, index): TextSegment<S> => {
    const end = cuts[index + 1] ?? text.length;
    return {
      start,
      text: text.slice(start, end),
      covering: spans.filter(
        span => span.start <= start && span.end >= end && span.end > span.start
      ),
      anchors: anchorsAt(start),
    };
  });
  return [
    ...segments,
    { start: text.length, text: '', covering: [], anchors: anchorsAt(text.length) },
  ];
}

/** The text after the edit. */
export function editText(text: string, edit: TextEdit): string {
  return text.slice(0, edit.start) + edit.inserted + text.slice(edit.start + edit.removed);
}

/**
 * The span after the edit: what comes after the edit moves, what holds the
 * edit grows or shrinks (`touched`), and what the edit cuts through is gone
 * (`null`).
 */
export function moveSpan<S extends TextSpan>(
  span: S,
  edit: TextEdit,
  options: MoveSpanOptions = {}
): MovedSpan<S> | null {
  const editEnd = edit.start + edit.removed;
  const difference = edit.inserted.length - edit.removed;
  const entersByTheEdge = options.inclusiveEdges === true && edit.removed === 0;
  const before = editEnd < span.start || (editEnd === span.start && !entersByTheEdge);
  if (before) {
    return { ...span, start: span.start + difference, end: span.end + difference, touched: false };
  }
  const after = edit.start > span.end || (edit.start === span.end && !entersByTheEdge);
  if (after) return { ...span, touched: false };
  if (edit.start >= span.start && editEnd <= span.end) {
    return { ...span, end: span.end + difference, touched: true };
  }
  return null;
}

/**
 * Applies one edit to a text and takes its spans along. Whoever owns the
 * spans decides what a touched one is worth: a tag whose text changed may
 * still hold, or may have to go.
 */
export function applyTextEdit<S extends TextSpan>(
  text: string,
  spans: readonly S[],
  edit: TextEdit,
  options: MoveSpanOptions = {}
): EditedText<S> {
  const kept: S[] = [];
  const touched: S[] = [];
  const removed: S[] = [];
  for (const span of spans) {
    const moved = moveSpan(span, edit, options);
    if (moved === null || moved.end <= moved.start) {
      removed.push(span);
      continue;
    }
    const { touched: wasTouched, ...rest } = moved;
    const next = rest as unknown as S;
    kept.push(next);
    if (wasTouched) touched.push(next);
  }
  return { text: editText(text, edit), spans: kept, touched, removed };
}

/**
 * The edit that takes one text to the other, by what the two have in common
 * at the start and at the end. The cursor after the edit settles the doubt
 * when the typed character repeats its neighbour. `null` when nothing changed.
 */
export function editBetween(before: string, after: string, caretAfter?: number): TextEdit | null {
  if (before === after) return null;
  const limit = Math.min(before.length, after.length);
  const commonStart = (max: number): number => {
    let same = 0;
    while (same < max && before[same] === after[same]) same += 1;
    return same;
  };
  const commonEnd = (max: number): number => {
    let same = 0;
    while (same < max && before[before.length - 1 - same] === after[after.length - 1 - same]) {
      same += 1;
    }
    return same;
  };
  let prefix: number;
  let suffix: number;
  if (caretAfter === undefined) {
    prefix = commonStart(limit);
    suffix = commonEnd(limit - prefix);
  } else {
    suffix = commonEnd(Math.min(limit, Math.max(0, after.length - caretAfter)));
    prefix = commonStart(limit - suffix);
  }
  return {
    start: prefix,
    removed: before.length - suffix - prefix,
    inserted: after.slice(prefix, after.length - suffix),
  };
}

/**
 * Select all, by steps: the smallest span that holds the selection and is
 * larger than it (the tag the cursor is in, then the block that holds that
 * tag); with none, the whole text. A bare cursor is in a span as with
 * `spanAt`: inside it or right at its end.
 */
export function widerSelection(
  spans: readonly TextSpan[],
  selection: TextSpan,
  textLength: number
): TextSpan {
  const collapsed = selection.start === selection.end;
  const holding = spans.filter(span =>
    collapsed
      ? selection.start > span.start && selection.start <= span.end
      : span.start <= selection.start &&
        selection.end <= span.end &&
        span.end - span.start > selection.end - selection.start
  );
  const smallest = [...holding].sort((a, b) => a.end - a.start - (b.end - b.start))[0];
  return smallest === undefined
    ? { start: 0, end: textLength }
    : { start: smallest.start, end: smallest.end };
}

/** The span the cursor is in: inside it or right at its end. The last one given wins. */
export function spanAt<S extends TextSpan>(spans: readonly S[], cursor: number): S | null {
  return [...spans].reverse().find(span => cursor > span.start && cursor <= span.end) ?? null;
}

/** The word around a position: letters, digits, and the `-` or `'` between them. */
export function wordAt(text: string, position: number): TextSpan {
  const isWord = (char: string | undefined): boolean =>
    char !== undefined && /[\p{L}\p{N}'’-]/u.test(char);
  let start = Math.max(0, Math.min(text.length, position));
  let end = start;
  while (start > 0 && isWord(text[start - 1])) start -= 1;
  while (end < text.length && isWord(text[end])) end += 1;
  return { start, end };
}

/**
 * What the gutter shows beside each paragraph: its number or, where a section
 * starts, the chip of the section. A paragraph is a written line up to the
 * line break; a blank line does not count and gets no number. The section
 * takes the number of the paragraph it starts in.
 */
export function paragraphMarks(
  text: string,
  sections: readonly TextSection[] = []
): readonly GutterMark[] {
  const marks: GutterMark[] = [];
  let position = 0;
  let number = 0;
  for (const line of text.split('\n')) {
    const end = position + line.length;
    if (line.trim() !== '') {
      number += 1;
      const start = position;
      const section = sections.find(s => s.position >= start && s.position <= end);
      marks.push(section === undefined ? { position, number } : { position, number, section });
    }
    position = end + 1;
  }
  return marks;
}
