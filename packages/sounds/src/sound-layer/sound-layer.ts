import type {
  PlayOptions,
  PlayRequest,
  PreferenceStorage,
  PreferencesListener,
  SilenceReason,
  SoundDefinition,
  SoundLayer,
  SoundLayerOptions,
  SoundNote,
  SoundPreferences,
  SoundSource,
} from './sound-layer.types';

/** Two plays of the same movement closer than this, in ms, are one. */
export const MIN_INTERVAL_BETWEEN_PLAYS_MS = 90;
/** Each play drifts up to this much in pitch (cents) and loudness (dB), so repeats feel alive. */
export const MAX_PITCH_DRIFT_CENTS = 25;
export const MAX_GAIN_DRIFT_DB = 1;
export const DEFAULT_VOLUME = 0.6;
export const DEFAULT_STORAGE_KEY = 'storytype.sounds';

export const decibelsToGain = (decibels: number): number => 10 ** (decibels / 20);
export const semitonesToRate = (semitones: number): number => 2 ** (semitones / 12);

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function readPreferences(
  storage: PreferenceStorage,
  key: string,
  defaults: SoundPreferences
): SoundPreferences {
  try {
    const stored: unknown = JSON.parse(storage.read(key) ?? 'null');
    if (typeof stored !== 'object' || stored === null) return defaults;
    const { muted, volume } = stored as Partial<Record<keyof SoundPreferences, unknown>>;
    if (typeof muted !== 'boolean' || typeof volume !== 'number' || Number.isNaN(volume)) {
      return defaults;
    }
    return { muted, volume: clamp(volume, 0, 1) };
  } catch {
    return defaults;
  }
}

/**
 * The sound layer: one place that decides whether a movement sounds, which
 * variant, how loud and at what pitch, and says why when it stays silent.
 */
export function createSoundLayer<Movement extends string>(
  options: SoundLayerOptions<Movement>
): SoundLayer<Movement> {
  const { pack, map, engine, storage } = options;
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
  const random = options.random ?? Math.random;
  const now = options.now ?? (() => performance.now());
  const prefersReducedMotion = options.prefersReducedMotion ?? (() => false);
  const defaults: SoundPreferences = {
    muted: false,
    volume: clamp(options.defaultVolume ?? DEFAULT_VOLUME, 0, 1),
  };

  const definitions = new Map<string, SoundDefinition<Movement>>(
    map.definitions.map(definition => [definition.movement, definition])
  );
  for (const definition of map.definitions) {
    for (const id of definition.sounds) {
      if (!(id in pack)) {
        throw new Error(`The sound "${id}" of "${definition.movement}" is not in the pack.`);
      }
    }
  }

  let preferences = readPreferences(storage, storageKey, defaults);
  let unlocked = false;
  let microphoneOpen = false;
  const lastVariant = new Map<string, number>();
  const lastPlay = new Map<string, number>();
  const listeners = new Set<PreferencesListener>();

  const savePreferences = (next: SoundPreferences): void => {
    preferences = next;
    storage.write(storageKey, JSON.stringify(next));
    for (const listener of listeners) listener({ ...next });
  };

  /** A random drift between −max and +max. */
  const drift = (max: number): number => (random() * 2 - 1) * max;

  const chooseVariant = (definition: SoundDefinition<Movement>): string => {
    const previous = lastVariant.get(definition.movement);
    const candidates = definition.sounds.map((_, i) => i).filter(i => i !== previous);
    const chosen =
      candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))] ?? 0;
    lastVariant.set(definition.movement, chosen);
    return definition.sounds[chosen] ?? definition.sounds[0];
  };

  const silenceReason = (definition: SoundDefinition<Movement>): SilenceReason | null => {
    if (!unlocked) return 'before-first-interaction';
    if (preferences.muted) return 'muted';
    if (preferences.volume === 0) return 'volume-zero';
    if (microphoneOpen) return 'microphone-open';
    if (definition.nature === 'gesture' && prefersReducedMotion()) return 'reduced-motion';
    const previous = lastPlay.get(definition.movement);
    if (previous !== undefined && now() - previous < MIN_INTERVAL_BETWEEN_PLAYS_MS) {
      return 'repeated';
    }
    return null;
  };

  return {
    map,

    async unlock() {
      unlocked = true;
      const sources: SoundSource[] = [
        ...new Set(map.definitions.flatMap(definition => definition.sounds)),
      ].map(id => pack[id] as SoundSource);
      await engine.unlock(sources);
    },

    get unlocked() {
      return unlocked;
    },

    play(movement, playOptions: PlayOptions = {}) {
      const definition = definitions.get(movement);
      if (definition === undefined) return { kind: 'silent', reason: 'unknown-movement' };
      const reason = silenceReason(definition);
      if (reason !== null) return { kind: 'silent', reason };
      lastPlay.set(movement, now());

      const source = pack[chooseVariant(definition)] as SoundSource;
      const notes: readonly SoundNote[] =
        playOptions.notes && playOptions.notes.length > 0 ? playOptions.notes : [{}];
      const requests: PlayRequest[] = notes.map(note => ({
        source,
        gain:
          preferences.volume * decibelsToGain((definition.gainDb ?? 0) + drift(MAX_GAIN_DRIFT_DB)),
        rate: semitonesToRate(
          (definition.semitones ?? 0) + (note.semitones ?? 0) + drift(MAX_PITCH_DRIFT_CENTS) / 100
        ),
        delayS: Math.max(0, note.delayS ?? 0),
      }));
      for (const request of requests) engine.play(request);
      return { kind: 'played', requests };
    },

    setMicrophoneOpen(open) {
      microphoneOpen = open;
    },

    mute(muted) {
      savePreferences({ ...preferences, muted });
    },

    toggleMuted() {
      savePreferences({ ...preferences, muted: !preferences.muted });
    },

    setVolume(volume) {
      savePreferences({ ...preferences, volume: clamp(volume, 0, 1) });
    },

    preferences: () => ({ ...preferences }),

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
