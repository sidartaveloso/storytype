/**
 * Ids that two tabs open on the same document never repeat. When two people
 * tag the same text at once, each in a tab, a counter per tab would hand the
 * same id to both, and one of the tags would vanish when the two are merged.
 * The mark is drawn when the tab loads.
 */

/** Four letters or digits: short enough to show, and rare to repeat between tabs. */
export function drawTabMark(random: () => number = defaultRandom): string {
  return (Math.floor(random() * 36 ** 4) % 36 ** 4).toString(36).padStart(4, '0');
}

function defaultRandom(): number {
  const drawn = new Uint32Array(1);
  globalThis.crypto.getRandomValues(drawn);
  return (drawn[0] ?? 0) / 2 ** 32;
}

let mark: string | undefined;

/** The mark of this tab, the same for as long as the tab lives. */
export function tabMark(): string {
  mark ??= drawTabMark();
  return mark;
}

/**
 * A maker of ids for one kind of thing: `tag-k3f9-1`, `tag-k3f9-2`. Another
 * tab, or this one after a reload, does not make the same.
 */
export function createTabIds(prefix: string, markOfTheTab: string = tabMark()): () => string {
  let counter = 0;
  return () => {
    counter += 1;
    return `${prefix}-${markOfTheTab}-${counter}`;
  };
}
