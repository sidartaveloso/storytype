import type {
  GuidedTourMemory,
  GuidedTourOutcome,
  GuidedTourStorage,
  HeldGuidedTour,
} from './GuidedTour.types';
import { GUIDED_TOUR_STORAGE_PREFIX } from './GuidedTour.types';

/** The key the browser keeps a tour under. */
export function guidedTourStorageKey(id: string): string {
  return `${GUIDED_TOUR_STORAGE_PREFIX}${id}`;
}

/** The `localStorage` of the browser, or `null` where there is none (a server, a blocked storage). */
export function defaultGuidedTourStorage(): GuidedTourStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** What the browser keeps of a tour; a tour it does not know has not been seen. */
export function readGuidedTourMemory(
  storage: GuidedTourStorage | null,
  id: string
): GuidedTourMemory {
  try {
    const kept: unknown = JSON.parse(storage?.getItem(guidedTourStorageKey(id)) ?? 'null');
    if (kept && typeof kept === 'object' && (kept as GuidedTourMemory).seen === true) {
      const { outcome } = kept as GuidedTourMemory;
      return outcome ? { seen: true, outcome } : { seen: true };
    }
  } catch {
    // A value the tour did not write reads as not seen.
  }
  return { seen: false };
}

/** Keeps in the browser that the person has closed or finished the tour. */
export function rememberGuidedTour(
  storage: GuidedTourStorage | null,
  id: string,
  outcome: GuidedTourOutcome
): void {
  try {
    storage?.setItem(guidedTourStorageKey(id), JSON.stringify({ seen: true, outcome }));
  } catch {
    // A full or blocked storage only means the tour may open on its own again.
  }
}

/**
 * How long a held tour waits for its screen. Past that, the person has gone
 * somewhere else, and the tour must not come back on a later visit.
 */
export const HELD_GUIDED_TOUR_TTL = 60_000;

/*
 * Kept outside the component on purpose: a tour drawn by each screen is
 * unmounted with the screen it leaves, and the one of the next screen picks
 * it up from here. In a single-page app the module outlives the screens.
 */
const held = new Map<string, HeldGuidedTour>();

export function holdGuidedTour(id: string, tour: HeldGuidedTour): void {
  held.set(id, tour);
}

export function dropHeldGuidedTour(id: string): void {
  held.delete(id);
}

/** The held tour of this screen, which is handed over only once; a stale one is dropped. */
export function takeHeldGuidedTour(
  id: string,
  screen: string | undefined,
  now: number = Date.now()
): HeldGuidedTour | undefined {
  const tour = held.get(id);
  if (!tour) return undefined;
  if (now - tour.heldAt > HELD_GUIDED_TOUR_TTL) {
    held.delete(id);
    return undefined;
  }
  if (tour.screen !== screen) return undefined;
  held.delete(id);
  return tour;
}

export function isGuidedTourHeld(id: string): boolean {
  return held.has(id);
}
