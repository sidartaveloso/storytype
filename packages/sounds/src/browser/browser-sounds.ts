import { createSoundLayer } from '../sound-layer/sound-layer';
import type { PreferenceStorage, SoundLayer } from '../sound-layer/sound-layer.types';
import { createWebAudioEngine } from '../web-audio-engine/web-audio-engine';
import type { BrowserSoundsOptions } from './browser-sounds.types';

/** The browser's `localStorage`, tolerant of private windows and blocked storage. */
export function browserStorage(win: Window): PreferenceStorage {
  return {
    read: key => {
      try {
        return win.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    write: (key, value) => {
      try {
        win.localStorage.setItem(key, value);
      } catch {
        // Storage refused (private window, quota): the preference lasts for the visit.
      }
    },
  };
}

/** Preferences kept in memory only: for tests, or where nothing should be stored. */
export function memoryStorage(): PreferenceStorage {
  const data = new Map<string, string>();
  return {
    read: key => data.get(key) ?? null,
    write: (key, value) => {
      data.set(key, value);
    },
  };
}

/**
 * Unlocks the layer on the first `pointerdown` or `keydown` on any of the
 * targets, once. Returns how to stop listening.
 */
export function installUnlock(
  targets: readonly EventTarget[],
  layer: Pick<SoundLayer, 'unlock'>
): () => void {
  const events = ['pointerdown', 'keydown'] as const;
  const stop = (): void => {
    for (const target of targets)
      for (const event of events) target.removeEventListener(event, unlock);
  };
  const unlock = (): void => {
    stop();
    void layer.unlock();
  };
  for (const target of targets) for (const event of events) target.addEventListener(event, unlock);
  return stop;
}

/**
 * The sound layer wired to the browser: the Web Audio engine, the preferences
 * in `localStorage`, `prefers-reduced-motion` read live, and the unlock on
 * the first gesture.
 */
export function createBrowserSounds<Movement extends string>(
  options: BrowserSoundsOptions<Movement>
): SoundLayer<Movement> {
  const win = options.window ?? window;
  const reducedMotion = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const layer = createSoundLayer<Movement>({
    ...options,
    engine: options.engine ?? createWebAudioEngine(),
    storage: options.storage ?? browserStorage(win),
    prefersReducedMotion: options.prefersReducedMotion ?? (() => reducedMotion?.matches ?? false),
  });
  installUnlock([win], layer);
  return layer;
}
