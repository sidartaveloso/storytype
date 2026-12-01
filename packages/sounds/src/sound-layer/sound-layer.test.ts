import { describe, expect, it, vi } from 'vitest';
import {
  createSoundLayer,
  DEFAULT_STORAGE_KEY,
  decibelsToGain,
  MIN_INTERVAL_BETWEEN_PLAYS_MS,
  semitonesToRate,
} from './sound-layer';
import type {
  AudioEngine,
  PlayRequest,
  PreferenceStorage,
  SoundDefinition,
  SoundLayerOptions,
  SoundMap,
  SoundPack,
  SoundRecipe,
} from './sound-layer.types';

type Movement = 'turn-page' | 'save' | 'toggle';

const chime: SoundRecipe = () => {};
const PACK: SoundPack = {
  'paper/a': '/sounds/paper-a.mp3',
  'paper/b': '/sounds/paper-b.mp3',
  'paper/c': '/sounds/paper-c.mp3',
  'bell/chime': chime,
  'switch/click': '/sounds/click.mp3',
};

const MAP: SoundMap<Movement> = {
  definitions: [
    {
      movement: 'turn-page',
      sounds: ['paper/a', 'paper/b', 'paper/c'],
      intent: 'A page under the fingers: light, never in the way.',
      nature: 'gesture',
      visualCue: 'The leaf curls and turns.',
      gainDb: -12,
    },
    {
      movement: 'save',
      sounds: ['bell/chime'],
      intent: 'It is kept: a short, warm confirmation.',
      nature: 'milestone',
      visualCue: 'A check mark and "Saved".',
      gainDb: -6,
      semitones: 2,
    },
    {
      movement: 'toggle',
      sounds: ['switch/click'],
      intent: 'A switch that clicks into place.',
      nature: 'gesture',
      visualCue: 'The switch slides.',
    },
  ],
  silences: [{ moment: 'Typing', because: 'A sound per key would be noise.' }],
};

function memoryStorage(initial: Record<string, string> = {}): PreferenceStorage & {
  readonly data: Record<string, string>;
} {
  const data = { ...initial };
  return {
    data,
    read: key => data[key] ?? null,
    write: (key, value) => {
      data[key] = value;
    },
  };
}

function setUp(extra: Partial<SoundLayerOptions<Movement>> = {}) {
  const played: PlayRequest[] = [];
  const engine: AudioEngine & { unlock: ReturnType<typeof vi.fn> } = {
    unlock: vi.fn(async () => {}),
    play: request => {
      played.push(request);
    },
  };
  let time = 1_000;
  const storage = memoryStorage();
  const layer = createSoundLayer<Movement>({
    pack: PACK,
    map: MAP,
    engine,
    storage,
    // The middle of the drift: no variation, so the numbers are exact.
    random: () => 0.5,
    now: () => time,
    ...extra,
  });
  return {
    layer,
    engine,
    played,
    storage,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

describe('before the first interaction', () => {
  it('plays nothing, and says why', () => {
    const { layer, played } = setUp();
    expect(layer.play('save')).toEqual({ kind: 'silent', reason: 'before-first-interaction' });
    expect(played).toHaveLength(0);
  });

  it('unlocking lets the sound out and hands every source of the map to the engine once', async () => {
    const { layer, engine } = setUp();
    await layer.unlock();
    expect(layer.unlocked).toBe(true);
    expect(engine.unlock).toHaveBeenCalledWith([
      '/sounds/paper-a.mp3',
      '/sounds/paper-b.mp3',
      '/sounds/paper-c.mp3',
      chime,
      '/sounds/click.mp3',
    ]);
  });
});

describe('play', () => {
  it('plays the movement at the default volume, with its gain and its pitch', async () => {
    const { layer } = setUp();
    await layer.unlock();
    const result = layer.play('save');
    expect(result).toEqual({
      kind: 'played',
      requests: [
        { source: chime, gain: 0.6 * decibelsToGain(-6), rate: semitonesToRate(2), delayS: 0 },
      ],
    });
  });

  it('a file and a recipe go through the same play', async () => {
    const { layer, played } = setUp();
    await layer.unlock();
    layer.play('toggle');
    layer.play('save');
    expect(played.map(r => typeof r.source)).toEqual(['string', 'function']);
  });

  it('drifts the pitch up to ±25 cents and the gain up to ±1 dB', async () => {
    const low = setUp({ random: () => 0 });
    await low.layer.unlock();
    low.layer.play('toggle');
    expect(low.played[0]?.rate).toBeCloseTo(semitonesToRate(-0.25));
    expect(low.played[0]?.gain).toBeCloseTo(0.6 * decibelsToGain(-1));

    const high = setUp({ random: () => 0.999999 });
    await high.layer.unlock();
    high.layer.play('toggle');
    expect(high.played[0]?.rate).toBeCloseTo(semitonesToRate(0.25), 4);
    expect(high.played[0]?.gain).toBeCloseTo(0.6 * decibelsToGain(1), 4);
  });

  it('never plays the same variant twice in a row', async () => {
    let n = 0;
    // Always "the first candidate": without the rule, it would always be paper/a.
    const { layer, played, advance } = setUp({ random: () => (n++ % 2 === 0 ? 0 : 0.5) });
    await layer.unlock();
    for (let i = 0; i < 6; i++) {
      layer.play('turn-page');
      advance(MIN_INTERVAL_BETWEEN_PLAYS_MS);
    }
    const sources = played.map(r => r.source);
    for (let i = 1; i < sources.length; i++) expect(sources[i]).not.toBe(sources[i - 1]);
  });

  it('two plays of the same movement within 90 ms are one', async () => {
    const { layer, advance } = setUp();
    await layer.unlock();
    expect(layer.play('toggle').kind).toBe('played');
    advance(MIN_INTERVAL_BETWEEN_PLAYS_MS - 1);
    expect(layer.play('toggle')).toEqual({ kind: 'silent', reason: 'repeated' });
    advance(1);
    expect(layer.play('toggle').kind).toBe('played');
  });

  it('different movements do not hold each other back', async () => {
    const { layer } = setUp();
    await layer.unlock();
    expect(layer.play('toggle').kind).toBe('played');
    expect(layer.play('save').kind).toBe('played');
  });

  it('plays several notes in one go, checked once by the rules', async () => {
    const { layer } = setUp();
    await layer.unlock();
    const result = layer.play('save', {
      notes: [{}, { semitones: 4, delayS: 0.12 }, { semitones: 7, delayS: 0.24 }],
    });
    expect(result.kind === 'played' && result.requests.map(r => [r.rate, r.delayS])).toEqual([
      [semitonesToRate(2), 0],
      [semitonesToRate(6), 0.12],
      [semitonesToRate(9), 0.24],
    ]);
  });

  it('a movement outside the map stays silent and says so', async () => {
    const { layer } = setUp();
    await layer.unlock();
    expect(layer.play('nowhere' as Movement)).toEqual({
      kind: 'silent',
      reason: 'unknown-movement',
    });
  });

  it('refuses a map that names a sound the pack does not have', () => {
    expect(() =>
      createSoundLayer({
        pack: {},
        map: {
          definitions: [
            { ...(MAP.definitions[0] as SoundDefinition<Movement>), sounds: ['missing/one'] },
          ],
        },
        engine: { unlock: async () => {}, play: () => {} },
        storage: memoryStorage(),
      })
    ).toThrow('"missing/one"');
  });
});

describe('intentional silence', () => {
  it('while a microphone listens, nothing plays', async () => {
    const { layer } = setUp();
    await layer.unlock();
    layer.setMicrophoneOpen(true);
    expect(layer.play('save')).toEqual({ kind: 'silent', reason: 'microphone-open' });
    layer.setMicrophoneOpen(false);
    expect(layer.play('save').kind).toBe('played');
  });

  it('with reduced motion, the gestures go quiet and the milestones stay', async () => {
    const { layer } = setUp({ prefersReducedMotion: () => true });
    await layer.unlock();
    expect(layer.play('turn-page')).toEqual({ kind: 'silent', reason: 'reduced-motion' });
    expect(layer.play('save').kind).toBe('played');
  });

  it('muted, or at volume zero, says which', async () => {
    const { layer } = setUp();
    await layer.unlock();
    layer.mute(true);
    expect(layer.play('save')).toEqual({ kind: 'silent', reason: 'muted' });
    layer.mute(false);
    layer.setVolume(0);
    expect(layer.play('save')).toEqual({ kind: 'silent', reason: 'volume-zero' });
  });

  it('the map keeps its intentional silences, to be read', () => {
    expect(setUp().layer.map.silences).toEqual(MAP.silences);
  });
});

describe('preferences', () => {
  it('mute and volume are remembered under the default key', () => {
    const { layer, storage } = setUp();
    layer.mute(true);
    layer.setVolume(0.3);
    expect(JSON.parse(storage.data[DEFAULT_STORAGE_KEY] ?? '{}')).toEqual({
      muted: true,
      volume: 0.3,
    });
  });

  it('the key is the project’s to choose', () => {
    const { layer, storage } = setUp({ storageKey: 'my-app.sounds' });
    layer.toggleMuted();
    expect(storage.data['my-app.sounds']).toBe('{"muted":true,"volume":0.6}');
  });

  it('the volume stays between 0 and 1', () => {
    const { layer } = setUp();
    layer.setVolume(4);
    expect(layer.preferences().volume).toBe(1);
    layer.setVolume(-1);
    expect(layer.preferences().volume).toBe(0);
  });

  it('starts with what was remembered, and ignores what is not valid', () => {
    const remembered = memoryStorage({ [DEFAULT_STORAGE_KEY]: '{"muted":true,"volume":0.25}' });
    expect(setUp({ storage: remembered }).layer.preferences()).toEqual({
      muted: true,
      volume: 0.25,
    });
    for (const broken of ['{', '"loud"', '{"muted":"yes","volume":1}', '{"muted":false}']) {
      const storage = memoryStorage({ [DEFAULT_STORAGE_KEY]: broken });
      expect(setUp({ storage }).layer.preferences()).toEqual({ muted: false, volume: 0.6 });
    }
  });

  it('a listener follows every change, until it unsubscribes', () => {
    const { layer } = setUp();
    const seen: boolean[] = [];
    const stop = layer.subscribe(p => seen.push(p.muted));
    layer.toggleMuted();
    layer.toggleMuted();
    stop();
    layer.toggleMuted();
    expect(seen).toEqual([true, false]);
  });
});
