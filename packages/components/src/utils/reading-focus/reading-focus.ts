import type {
  ItemBox,
  ReaderAddress,
  ReadingLine,
  ReadingView,
  TimedItem,
} from './reading-focus.types';

/**
 * The item being read: the last one whose top already crossed the reading
 * line. Before the first item crosses it, the first; at the end of the page,
 * the last (a short last item may never reach the line). The boxes come in
 * reading order. Without boxes, `undefined`.
 */
export function itemOnReadingLine(
  boxes: readonly ItemBox[],
  reading: ReadingLine
): string | undefined {
  if (boxes.length === 0) return undefined;
  if (reading.atEnd) {
    const kept = boxes.find(box => box.id === reading.current);
    const inBand =
      kept !== undefined &&
      reading.visibleTop !== undefined &&
      reading.visibleBottom !== undefined &&
      kept.top >= reading.visibleTop &&
      kept.top < reading.visibleBottom;
    return inBand ? kept.id : boxes[boxes.length - 1]?.id;
  }
  let current = boxes[0]?.id;
  for (const box of boxes) {
    if (box.top <= reading.line) current = box.id;
    else break;
  }
  return current;
}

/**
 * The reading line of a viewport (or of an area that scrolls): `ratio` of the
 * way down the free height, under whatever is stuck at the top (`offset`).
 */
export function readingLineOf(height: number, offset = 0, ratio = 0.35): number {
  const free = Math.max(0, height - offset);
  return offset + free * Math.min(1, Math.max(0, ratio));
}

/**
 * Where the reading line is at a point of the scroll. It rests `ratio` of the
 * way down the visible band; near the ends of the scroll it sweeps the band,
 * so every item crosses it once: in the first stretch it comes down from the
 * top of the band to where it rests, in the last stretch from there to the
 * bottom. On a page too short for both stretches, it goes from the top to the
 * bottom in step with the scroll. Without scroll, it rests.
 */
export function readingLineWhileScrolling(
  visibleTop: number,
  visibleBottom: number,
  scrollTop: number,
  maxScroll: number,
  ratio = 0.35
): number {
  const rest = readingLineOf(visibleBottom - visibleTop, 0, ratio) + visibleTop;
  if (maxScroll <= 0) return rest;
  const scrolled = Math.min(maxScroll, Math.max(0, scrollTop));
  const comingDown = rest - visibleTop;
  const goingDown = visibleBottom - rest;
  if (maxScroll < comingDown + goingDown) {
    return visibleTop + (visibleBottom - visibleTop) * (scrolled / maxScroll);
  }
  if (scrolled < comingDown) return visibleTop + scrolled;
  const lastStretch = maxScroll - goingDown;
  if (scrolled > lastStretch) return rest + (scrolled - lastStretch);
  return rest;
}

/**
 * The item in focus while reading: the one on the reading line (which sweeps
 * the screen near the ends of the scroll, so no item is skipped) and, at the
 * end of the page, the item the reader went to while it is still on screen.
 */
export function itemInFocusWhileReading(view: ReadingView): string | undefined {
  const line = readingLineWhileScrolling(
    view.visibleTop,
    view.visibleBottom,
    view.scrollTop,
    view.scrollHeight - view.clientHeight,
    view.ratio
  );
  return itemOnReadingLine(view.boxes, {
    line,
    atEnd: reachedEnd(view.scrollTop, view.clientHeight, view.scrollHeight),
    ...(view.keep === undefined
      ? {}
      : { current: view.keep, visibleTop: view.visibleTop, visibleBottom: view.visibleBottom }),
  });
}

/** Whether something that scrolls reached its end, with a small slack. */
export function reachedEnd(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  slack = 2
): boolean {
  return scrollHeight > clientHeight && scrollTop + clientHeight >= scrollHeight - slack;
}

/**
 * The item playing at an instant: the last one that started at it or before
 * (a little ahead, so a seek to the start of an item lands on it). Before the
 * first, the first. The items come in order of start.
 */
export function itemAtTime(items: readonly TimedItem[], time: number): string | undefined {
  if (items.length === 0) return undefined;
  let current = items[0]?.id;
  for (const item of items) {
    if (item.start <= time + 0.05) current = item.id;
    else break;
  }
  return current;
}

/** The neighbour of an item in a list: `-1` the previous, `+1` the next; none at the ends. */
export function neighbourOf(
  ids: readonly string[],
  id: string | undefined,
  step: -1 | 1
): string | undefined {
  const index = id === undefined ? -1 : ids.indexOf(id);
  if (index < 0) return step === 1 ? ids[0] : undefined;
  return ids[index + step];
}

const PART = /^([a-z]+)=(.*)$/;

/** Reads the state of a reader from an address hash (with or without the `#`). */
export function parseReaderAddress(hash: string): ReaderAddress {
  const text = hash.startsWith('#') ? hash.slice(1) : hash;
  let item: string | undefined;
  let guide: boolean | undefined;
  let simple: boolean | undefined;
  let time: number | undefined;
  for (const raw of text.split('&')) {
    if (raw === '') continue;
    const part = safeDecode(raw);
    const match = PART.exec(part);
    if (!match) {
      if (item === undefined) item = part;
      continue;
    }
    const [, key, value] = match;
    if (key === 'guide') guide = value !== '0';
    else if (key === 'simple') simple = value === '1';
    else if (key === 't') {
      const seconds = Number(value);
      if (Number.isFinite(seconds) && seconds >= 0) time = Math.floor(seconds);
    }
  }
  return {
    ...(item !== undefined ? { item } : {}),
    ...(guide !== undefined ? { guide } : {}),
    ...(simple !== undefined ? { simple } : {}),
    ...(time !== undefined ? { time } : {}),
  };
}

/**
 * Writes the state of a reader as an address hash, without the `#`. Only
 * what differs from the default goes in: the guide only when hidden, the
 * simple reading only when on, the time only past zero. Empty when there is
 * nothing to keep.
 */
export function formatReaderAddress(address: ReaderAddress): string {
  const parts: string[] = [];
  if (address.item) parts.push(encodeURIComponent(address.item));
  if (address.guide === false) parts.push('guide=0');
  if (address.simple === true) parts.push('simple=1');
  if (address.time !== undefined && address.time > 0) parts.push(`t=${Math.floor(address.time)}`);
  return parts.join('&');
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
