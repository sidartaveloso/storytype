import { describe, expect, it, vi } from 'vitest';
import type { AudioEngine } from '../sound-layer/sound-layer.types';
import {
  browserStorage,
  createBrowserSounds,
  installUnlock,
  memoryStorage,
} from './browser-sounds';

/** A window with just what the layer touches: events, storage and media queries. */
function fakeWindow(options: { reducedMotion?: boolean; storageFails?: boolean } = {}) {
  const target = new EventTarget();
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => {
      if (options.storageFails) throw new Error('blocked');
      return data.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (options.storageFails) throw new Error('blocked');
      data.set(key, value);
    },
  };
  const win = Object.assign(target, {
    localStorage,
    matchMedia: (query: string) => ({
      matches: query.includes('reduce') && (options.reducedMotion ?? false),
    }),
  });
  return { win: win as unknown as Window, data };
}

const engine = (): AudioEngine & { unlock: ReturnType<typeof vi.fn> } => ({
  unlock: vi.fn(async () => {}),
  play: () => {},
});

const MAP = {
  definitions: [
    {
      movement: 'flip',
      sounds: ['synth/flip'] as [string],
      intent: 'A page turns.',
      nature: 'gesture' as const,
      visualCue: 'The leaf turns.',
    },
    {
      movement: 'done',
      sounds: ['synth/done'] as [string],
      intent: 'Finished.',
      nature: 'milestone' as const,
      visualCue: 'A tick.',
    },
  ],
};
const PACK = { 'synth/flip': () => {}, 'synth/done': () => {} };

describe('installUnlock', () => {
  it('unlocks on the first pointerdown or keydown of any target, once', () => {
    const a = new EventTarget();
    const b = new EventTarget();
    const layer = { unlock: vi.fn(async () => {}) };
    installUnlock([a, b], layer);
    b.dispatchEvent(new Event('keydown'));
    a.dispatchEvent(new Event('pointerdown'));
    b.dispatchEvent(new Event('pointerdown'));
    expect(layer.unlock).toHaveBeenCalledTimes(1);
  });

  it('can stop listening before anything happens', () => {
    const a = new EventTarget();
    const layer = { unlock: vi.fn(async () => {}) };
    installUnlock([a], layer)();
    a.dispatchEvent(new Event('pointerdown'));
    expect(layer.unlock).not.toHaveBeenCalled();
  });
});

describe('createBrowserSounds', () => {
  it('stays silent until the first gesture on the window, then plays', async () => {
    const { win } = fakeWindow();
    const fake = engine();
    const sounds = createBrowserSounds({ window: win, pack: PACK, map: MAP, engine: fake });
    expect(sounds.play('done')).toEqual({ kind: 'silent', reason: 'before-first-interaction' });
    win.dispatchEvent(new Event('pointerdown'));
    await Promise.resolve();
    expect(fake.unlock).toHaveBeenCalled();
    expect(sounds.play('done').kind).toBe('played');
  });

  it('remembers the preferences in localStorage, under the chosen key', () => {
    const { win, data } = fakeWindow();
    const sounds = createBrowserSounds({
      window: win,
      pack: PACK,
      map: MAP,
      engine: engine(),
      storageKey: 'reader.sounds',
    });
    sounds.mute(true);
    expect(data.get('reader.sounds')).toBe('{"muted":true,"volume":0.6}');
  });

  it('reads prefers-reduced-motion from the window: gestures quiet, milestones stay', async () => {
    const { win } = fakeWindow({ reducedMotion: true });
    const sounds = createBrowserSounds({ window: win, pack: PACK, map: MAP, engine: engine() });
    await sounds.unlock();
    expect(sounds.play('flip')).toEqual({ kind: 'silent', reason: 'reduced-motion' });
    expect(sounds.play('done').kind).toBe('played');
  });
});

describe('storages', () => {
  it('blocked localStorage reads nothing and refuses quietly', () => {
    const { win } = fakeWindow({ storageFails: true });
    const storage = browserStorage(win);
    expect(storage.read('x')).toBeNull();
    expect(() => storage.write('x', '1')).not.toThrow();
  });

  it('memory storage keeps values for the visit', () => {
    const storage = memoryStorage();
    storage.write('k', 'v');
    expect(storage.read('k')).toBe('v');
    expect(storage.read('other')).toBeNull();
  });
});
