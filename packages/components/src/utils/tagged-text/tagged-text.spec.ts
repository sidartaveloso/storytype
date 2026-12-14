import { describe, expect, it } from 'vitest';
import {
  applyTextEdit,
  editBetween,
  editText,
  moveSpan,
  paragraphMarks,
  segmentText,
  spanAt,
  widerSelection,
  wordAt,
} from './tagged-text';
import type { TextSpan } from './tagged-text.types';

describe('segmentText', () => {
  const text = 'The lantern keeper lit the lamp.';

  it('gives the whole text back, cut where each span starts and ends', () => {
    const keeper = { start: 4, end: 18 };
    const segments = segmentText({ text, spans: [keeper] });
    expect(segments.map(s => s.text)).toEqual(['The ', 'lantern keeper', ' lit the lamp.', '']);
    expect(segments.map(s => s.text).join('')).toBe(text);
    expect(segments[1]?.covering).toEqual([keeper]);
    expect(segments[0]?.covering).toEqual([]);
  });

  it('a piece under two spans lists both', () => {
    const outer = { start: 0, end: 18 };
    const inner = { start: 4, end: 11 };
    const segments = segmentText({ text, spans: [outer, inner] });
    expect(segments.find(s => s.text === 'lantern')?.covering).toEqual([outer, inner]);
    expect(segments.find(s => s.text === ' keeper')?.covering).toEqual([outer]);
  });

  it('puts each anchor at the start of a piece, the end of the text included', () => {
    const segments = segmentText({
      text,
      spans: [],
      anchors: [
        { name: 'cursor', position: 4 },
        { name: 'end', position: text.length },
      ],
    });
    expect(segments.find(s => s.start === 4)?.anchors).toEqual(['cursor']);
    expect(segments[segments.length - 1]).toMatchObject({ text: '', anchors: ['end'] });
  });

  it('ignores an empty span and keeps positions inside the text', () => {
    const segments = segmentText({
      text: 'abc',
      spans: [
        { start: 1, end: 1 },
        { start: 2, end: 99 },
      ],
      anchors: [{ name: 'far', position: 99 }],
    });
    expect(segments.map(s => s.text).join('')).toBe('abc');
    expect(segments.find(s => s.start === 1)?.covering).toEqual([]);
    expect(segments[segments.length - 1]?.anchors).toEqual(['far']);
  });
});

describe('moveSpan', () => {
  const span: TextSpan = { start: 10, end: 20 };

  it('moves along with what is typed before it', () => {
    expect(moveSpan(span, { start: 2, removed: 0, inserted: 'abc' })).toEqual({
      start: 13,
      end: 23,
      touched: false,
    });
  });

  it('stays where it is when the edit comes after it', () => {
    expect(moveSpan(span, { start: 25, removed: 3, inserted: '' })).toEqual({
      ...span,
      touched: false,
    });
  });

  it('grows and is touched when the edit happens inside it', () => {
    expect(moveSpan(span, { start: 12, removed: 1, inserted: 'xyz' })).toEqual({
      start: 10,
      end: 22,
      touched: true,
    });
  });

  it('is gone when the edit cuts through one of its ends', () => {
    expect(moveSpan(span, { start: 8, removed: 5, inserted: '' })).toBeNull();
    expect(moveSpan(span, { start: 18, removed: 5, inserted: '' })).toBeNull();
  });

  it('typing at the edges stays outside, unless the edges are inclusive', () => {
    const atStart = { start: 10, removed: 0, inserted: 'x' };
    const atEnd = { start: 20, removed: 0, inserted: 'x' };
    expect(moveSpan(span, atStart)).toEqual({ start: 11, end: 21, touched: false });
    expect(moveSpan(span, atEnd)).toEqual({ ...span, touched: false });
    expect(moveSpan(span, atStart, { inclusiveEdges: true })).toEqual({
      start: 10,
      end: 21,
      touched: true,
    });
    expect(moveSpan(span, atEnd, { inclusiveEdges: true })).toEqual({
      start: 10,
      end: 21,
      touched: true,
    });
  });
});

describe('applyTextEdit', () => {
  const text = 'Mara Voss keeps the north lantern.';
  const name = { id: 'a', start: 0, end: 9 };
  const place = { id: 'b', start: 20, end: 33 };

  it('applies the edit and takes the spans along', () => {
    const edited = applyTextEdit(text, [name, place], { start: 10, removed: 5, inserted: 'tends' });
    expect(edited.text).toBe('Mara Voss tends the north lantern.');
    expect(edited.spans).toEqual([name, place]);
    expect(edited.touched).toEqual([]);
    expect(edited.removed).toEqual([]);
  });

  it('says which spans had their text changed and which were cut', () => {
    const edited = applyTextEdit(text, [name, place], { start: 5, removed: 20, inserted: '' });
    expect(edited.text).toBe('Mara  lantern.');
    expect(edited.removed).toEqual([name, place]);
    const inside = applyTextEdit(text, [name, place], { start: 5, removed: 4, inserted: 'Vale' });
    expect(inside.touched).toEqual([name]);
    expect(inside.spans).toEqual([name, place]);
  });

  it('a span emptied by the edit is removed', () => {
    const edited = applyTextEdit(text, [name], { start: 0, removed: 9, inserted: '' });
    expect(edited.spans).toEqual([]);
    expect(edited.removed).toEqual([name]);
  });

  it('editText alone gives the text', () => {
    expect(editText('abc', { start: 1, removed: 1, inserted: 'XY' })).toBe('aXYc');
  });
});

describe('editBetween', () => {
  it('is null when nothing changed', () => {
    expect(editBetween('same', 'same')).toBeNull();
  });

  it('finds an insertion, a removal and a replacement', () => {
    expect(editBetween('ab', 'aXb')).toEqual({ start: 1, removed: 0, inserted: 'X' });
    expect(editBetween('aXb', 'ab')).toEqual({ start: 1, removed: 1, inserted: '' });
    expect(editBetween('a cat b', 'a dog b')).toEqual({ start: 2, removed: 3, inserted: 'dog' });
  });

  it('the cursor settles where a repeated character was typed', () => {
    expect(editBetween('aa', 'aaa')).toEqual({ start: 2, removed: 0, inserted: 'a' });
    expect(editBetween('aa', 'aaa', 1)).toEqual({ start: 0, removed: 0, inserted: 'a' });
    expect(editBetween('aa', 'aaa', 2)).toEqual({ start: 1, removed: 0, inserted: 'a' });
  });

  it('applying the edit found gives the second text', () => {
    const before = 'The keeper lit the lamp.';
    const after = 'The old keeper lit a lamp.';
    const edit = editBetween(before, after);
    expect(edit).not.toBeNull();
    if (edit) expect(editText(before, edit)).toBe(after);
  });
});

describe('spanAt', () => {
  const spans = [
    { id: 'a', start: 0, end: 5 },
    { id: 'b', start: 8, end: 12 },
  ];

  it('finds the span the cursor is inside or right at the end of', () => {
    expect(spanAt(spans, 3)?.id).toBe('a');
    expect(spanAt(spans, 5)?.id).toBe('a');
    expect(spanAt(spans, 12)?.id).toBe('b');
  });

  it('the start of a span and the text between spans belong to none', () => {
    expect(spanAt(spans, 0)).toBeNull();
    expect(spanAt(spans, 8)).toBeNull();
    expect(spanAt(spans, 6)).toBeNull();
  });
});

describe('wordAt', () => {
  it('takes the word around the position, accents and hyphen included', () => {
    const text = 'a vila de Pedra-Alta, à beira-mar';
    expect(wordAt(text, 12)).toEqual({ start: 10, end: 20 });
    expect(wordAt(text, 22)).toEqual({ start: 22, end: 23 });
  });

  it('between words it is empty', () => {
    expect(wordAt('a  b', 2)).toEqual({ start: 2, end: 2 });
  });
});

describe('paragraphMarks', () => {
  const text = 'TITLE\n\nFirst paragraph.\nSecond paragraph.\n\n   \nThird.';

  it('numbers the written paragraphs and skips the blank lines', () => {
    expect(paragraphMarks(text)).toEqual([
      { position: 0, number: 1 },
      { position: 7, number: 2 },
      { position: 24, number: 3 },
      { position: 47, number: 4 },
    ]);
  });

  it('the section takes the number of the paragraph it starts in', () => {
    const section = { position: 24, chip: '§1', description: 'Section one' };
    const marks = paragraphMarks(text, [section]);
    expect(marks[2]).toEqual({ position: 24, number: 3, section });
    expect(marks[1]?.section).toBeUndefined();
  });

  it('an empty text has no marks', () => {
    expect(paragraphMarks('')).toEqual([]);
  });
});

describe('widerSelection', () => {
  // "It was agreed that Tobias Reed signs." — a block over the sentence, a name inside it
  const block = { start: 0, end: 37 };
  const name = { start: 19, end: 30 };
  const spans = [block, name];
  const length = 45;

  it('from a cursor in a name, selects the name; then the block; then the whole text', () => {
    const first = widerSelection(spans, { start: 22, end: 22 }, length);
    expect(first).toEqual(name);
    const second = widerSelection(spans, first, length);
    expect(second).toEqual(block);
    expect(widerSelection(spans, second, length)).toEqual({ start: 0, end: length });
  });

  it('a cursor right at the end of a tag is in it; right at its start, it is not', () => {
    expect(widerSelection([name], { start: 30, end: 30 }, length)).toEqual(name);
    expect(widerSelection([name], { start: 19, end: 19 }, length)).toEqual({
      start: 0,
      end: length,
    });
  });

  it('a selection inside a tag grows to the tag; outside every tag, to the whole text', () => {
    expect(widerSelection(spans, { start: 20, end: 25 }, length)).toEqual(name);
    expect(widerSelection([name], { start: 32, end: 40 }, length)).toEqual({
      start: 0,
      end: length,
    });
  });
});
