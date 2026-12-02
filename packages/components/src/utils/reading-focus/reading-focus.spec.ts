import { describe, expect, it } from 'vitest';
import {
  formatReaderAddress,
  itemAtTime,
  itemOnReadingLine,
  neighbourOf,
  parseReaderAddress,
  reachedEnd,
  readingLineOf,
} from './reading-focus';

const BOXES = [
  { id: 'intro', top: 100, bottom: 400 },
  { id: 'scope', top: 420, bottom: 900 },
  { id: 'terms', top: 920, bottom: 1000 },
];

describe('itemOnReadingLine', () => {
  it('is the last item whose top crossed the line', () => {
    expect(itemOnReadingLine(BOXES, { line: 500, atEnd: false })).toBe('scope');
  });

  it('is the first before any item crosses the line', () => {
    expect(itemOnReadingLine(BOXES, { line: 50, atEnd: false })).toBe('intro');
  });

  it('is the last at the end of the page, even if it never reached the line', () => {
    expect(itemOnReadingLine(BOXES, { line: 500, atEnd: true })).toBe('terms');
  });

  it('at the end, keeps an item in focus that is still on screen', () => {
    const reading = { line: 500, atEnd: true, visibleTop: 80, visibleBottom: 1000 };
    expect(itemOnReadingLine(BOXES, { ...reading, current: 'scope' })).toBe('scope');
    expect(itemOnReadingLine(BOXES, { ...reading, current: 'intro' })).toBe('intro');
    expect(itemOnReadingLine(BOXES, { ...reading, visibleTop: 200, current: 'intro' })).toBe('terms');
  });

  it('is nothing without items', () => {
    expect(itemOnReadingLine([], { line: 500, atEnd: false })).toBeUndefined();
  });
});

describe('readingLineOf', () => {
  it('sits a share of the way down the free height, under what is stuck at the top', () => {
    expect(readingLineOf(1000, 100, 0.5)).toBe(550);
    expect(readingLineOf(1000)).toBe(350);
  });

  it('keeps the share between 0 and 1', () => {
    expect(readingLineOf(1000, 0, 2)).toBe(1000);
    expect(readingLineOf(1000, 0, -1)).toBe(0);
  });
});

describe('reachedEnd', () => {
  it('is true at the bottom, with a small slack', () => {
    expect(reachedEnd(999, 1000, 2000)).toBe(true);
    expect(reachedEnd(900, 1000, 2000)).toBe(false);
  });

  it('is false when nothing scrolls', () => {
    expect(reachedEnd(0, 1000, 1000)).toBe(false);
  });
});

describe('itemAtTime', () => {
  const ITEMS = [
    { id: 'a', start: 0 },
    { id: 'b', start: 10 },
    { id: 'c', start: 25.5 },
  ];

  it('is the last item that started', () => {
    expect(itemAtTime(ITEMS, 12)).toBe('b');
    expect(itemAtTime(ITEMS, 99)).toBe('c');
  });

  it('lands on an item when the seek is a hair before its start', () => {
    expect(itemAtTime(ITEMS, 25.47)).toBe('c');
  });

  it('is the first before anything starts, and nothing without items', () => {
    expect(itemAtTime([{ id: 'x', start: 3 }], 0)).toBe('x');
    expect(itemAtTime([], 3)).toBeUndefined();
  });
});

describe('neighbourOf', () => {
  const IDS = ['a', 'b', 'c'];

  it('steps back and forth, and stops at the ends', () => {
    expect(neighbourOf(IDS, 'b', 1)).toBe('c');
    expect(neighbourOf(IDS, 'b', -1)).toBe('a');
    expect(neighbourOf(IDS, 'c', 1)).toBeUndefined();
    expect(neighbourOf(IDS, 'a', -1)).toBeUndefined();
  });

  it('starts at the first when nothing is in focus', () => {
    expect(neighbourOf(IDS, undefined, 1)).toBe('a');
    expect(neighbourOf(IDS, 'missing', -1)).toBeUndefined();
  });
});

describe('the address', () => {
  it('reads the item, the guide, the simple reading and the time', () => {
    expect(parseReaderAddress('#scope&guide=0&simple=1&t=42')).toEqual({
      item: 'scope',
      guide: false,
      simple: true,
      time: 42,
    });
  });

  it('reads nothing from an empty hash, and ignores what it does not know', () => {
    expect(parseReaderAddress('')).toEqual({});
    expect(parseReaderAddress('#x=1&t=-3&t=abc')).toEqual({});
  });

  it('decodes the item', () => {
    expect(parseReaderAddress('#se%C3%A7%C3%A3o')).toEqual({ item: 'seção' });
  });

  it('writes only what differs from the default', () => {
    expect(formatReaderAddress({ item: 'scope', guide: true, simple: false, time: 0 })).toBe('scope');
    expect(formatReaderAddress({ item: 'scope', guide: false, simple: true, time: 42.9 })).toBe(
      'scope&guide=0&simple=1&t=42',
    );
    expect(formatReaderAddress({})).toBe('');
  });

  it('reads back what it writes', () => {
    const address = { item: 'seção 2', guide: false, simple: true, time: 7 };
    expect(parseReaderAddress(formatReaderAddress(address))).toEqual(address);
  });
});
