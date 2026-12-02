import type { ItemBox, ReaderAddress, ReadingLine, TimedItem } from './reading-focus.types';

/**
 * The item being read: the last one whose top already crossed the reading
 * line. Before the first item crosses it, the first; at the end of the page,
 * the last (a short last item may never reach the line). The boxes come in
 * reading order. Without boxes, `undefined`.
 */
export function itemOnReadingLine(
  boxes: readonly ItemBox[],
  reading: ReadingLine,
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

/** Whether something that scrolls reached its end, with a small slack. */
export function reachedEnd(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  slack = 2,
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
  step: -1 | 1,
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
