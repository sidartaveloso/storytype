import { describe, expect, it } from 'vitest';
import {
  formatReaderAddress,
  itemAtTime,
  itemInFocusWhileReading,
  itemOnReadingLine,
  neighbourOf,
  parseReaderAddress,
  reachedEnd,
  readingLineOf,
  readingLineWhileScrolling,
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
    expect(itemOnReadingLine(BOXES, { ...reading, visibleTop: 200, current: 'intro' })).toBe(
      'terms'
    );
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
    expect(formatReaderAddress({ item: 'scope', guide: true, simple: false, time: 0 })).toBe(
      'scope'
    );
    expect(formatReaderAddress({ item: 'scope', guide: false, simple: true, time: 42.9 })).toBe(
      'scope&guide=0&simple=1&t=42'
    );
    expect(formatReaderAddress({})).toBe('');
  });

  it('reads back what it writes', () => {
    const address = { item: 'seção 2', guide: false, simple: true, time: 7 };
    expect(parseReaderAddress(formatReaderAddress(address))).toEqual(address);
  });
});

/**
 * Scrolls a page from the top to the end, 1 px at a time, and collects every
 * item that got the focus. The layout is the one measured in the Scroll story
 * of the ContentReader at 1280 × 800: a short page (206 px of scroll) whose
 * last items are short.
 */
function focusedWhileScrolling(layout: {
  items: readonly (readonly [string, number, number])[];
  stuck: number;
  height: number;
  scrollHeight: number;
}): string[] {
  const seen: string[] = [];
  const max = layout.scrollHeight - layout.height;
  for (let scrollTop = 0; scrollTop <= max; scrollTop++) {
    const id = itemInFocusWhileReading({
      boxes: layout.items.map(([itemId, top, bottom]) => ({
        id: itemId,
        top: top - scrollTop,
        bottom: bottom - scrollTop,
      })),
      visibleTop: layout.stuck,
      visibleBottom: layout.height,
      scrollTop,
      clientHeight: layout.height,
      scrollHeight: layout.scrollHeight,
    });
    if (id !== undefined && seen.at(-1) !== id) seen.push(id);
  }
  return seen;
}

const SHORT_PAGE = {
  items: [
    ['scope', 135, 316],
    ['payment', 316, 498],
    ['ownership', 498, 679],
    ['secrecy', 679, 830],
    ['ending', 830, 982],
  ] as const,
  stuck: 111,
  height: 800,
  scrollHeight: 1006,
};

/** A long page: 3000 px of scroll, items of 400 px, the last two short. */
const LONG_PAGE = {
  items: [
    ...Array.from(
      { length: 8 },
      (_, i) => [`part-${i + 1}`, 120 + i * 400, 520 + i * 400] as const
    ),
    ['annex', 3320, 3420],
    ['signatures', 3420, 3500],
  ] as const,
  stuck: 80,
  height: 800,
  scrollHeight: 3800,
};

describe('readingLineWhileScrolling', () => {
  it('comes down from the top of the band, rests, then goes down to the bottom', () => {
    // band 100–800, rests at 100 + 700 × 0.35 = 345; 2000 px of scroll.
    expect(readingLineWhileScrolling(100, 800, 0, 2000)).toBe(100);
    expect(readingLineWhileScrolling(100, 800, 100, 2000)).toBe(200);
    expect(readingLineWhileScrolling(100, 800, 1000, 2000)).toBe(345);
    expect(readingLineWhileScrolling(100, 800, 2000, 2000)).toBe(800);
  });

  it('on a short page, goes from the top to the bottom in step with the scroll', () => {
    expect(readingLineWhileScrolling(100, 800, 0, 200)).toBe(100);
    expect(readingLineWhileScrolling(100, 800, 100, 200)).toBe(450);
    expect(readingLineWhileScrolling(100, 800, 200, 200)).toBe(800);
  });

  it('rests when nothing scrolls', () => {
    expect(readingLineWhileScrolling(100, 800, 0, 0)).toBe(345);
  });
});

describe('itemInFocusWhileReading', () => {
  it('scrolling from the top to the end gives the focus to every item, in order', () => {
    expect(focusedWhileScrolling(SHORT_PAGE)).toEqual([
      'scope',
      'payment',
      'ownership',
      'secrecy',
      'ending',
    ]);
  });

  it('does the same on a long page whose last items are short', () => {
    expect(focusedWhileScrolling(LONG_PAGE)).toEqual(LONG_PAGE.items.map(([id]) => id));
  });

  it('on the long page, the focus waits on the reading line in the middle of the scroll', () => {
    // At 1000 px of scroll the line rests at 80 + 720 × 0.35 = 332, that is 1332 on the page: part-4.
    const scrollTop = 1000;
    const id = itemInFocusWhileReading({
      boxes: LONG_PAGE.items.map(([itemId, top, bottom]) => ({
        id: itemId,
        top: top - scrollTop,
        bottom: bottom - scrollTop,
      })),
      visibleTop: LONG_PAGE.stuck,
      visibleBottom: LONG_PAGE.height,
      scrollTop,
      clientHeight: LONG_PAGE.height,
      scrollHeight: LONG_PAGE.scrollHeight,
    });
    expect(id).toBe('part-4');
  });
});
