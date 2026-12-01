/**
 * A recipe synthesises a sound in code, at the moment it plays: it builds the
 * Web Audio nodes it needs, connects them to `destination` (which already
 * carries the gain) and schedules them from `at`, in the context's seconds.
 * `rate` is the playback rate the layer chose (pitch and variation): multiply
 * the frequencies by it.
 */
export type SoundRecipe = (sound: RecipeContext) => void;

export interface RecipeContext {
  readonly context: BaseAudioContext;
  readonly destination: AudioNode;
  readonly at: number;
  readonly rate: number;
}

/**
 * Who made a sound, for the credits a screen shows: only for the sounds that
 * came from someone else's work.
 */
export interface SoundCredit {
  readonly author: string;
  /** The work the sounds come from. */
  readonly work: string;
  readonly license: string;
  /** The work's repository. */
  readonly url: string;
  /** The work's site, when it has one. */
  readonly site?: string;
  /** The credit as one line, ready to show. */
  readonly text: string;
}

/** Where a sound comes from: the URL of an audio file, or a recipe. */
export type SoundSource = string | SoundRecipe;

/** The sounds a project uses, by id. Ids are the project's own, e.g. `paper/turn`. */
export type SoundPack = Readonly<Record<string, SoundSource>>;

/**
 * The nature of a movement. A `gesture` follows the hand (a tap, a toggle, a
 * page turned) and goes quiet when the person prefers reduced motion; a
 * `milestone` marks something that happened (saved, finished, arrived) and
 * stays.
 */
export type SoundNature = 'gesture' | 'milestone';

/** What one movement of the interface sounds like, and why. */
export interface SoundDefinition<Movement extends string = string> {
  readonly movement: Movement;
  /** One sound, or variants that take turns (never the same one twice in a row). */
  readonly sounds: readonly [string, ...string[]];
  /** Why this sound: what it should make the person feel or understand. */
  readonly intent: string;
  readonly nature: SoundNature;
  /** What the screen shows at the same time: a sound never carries meaning alone. */
  readonly visualCue: string;
  /** Loudness, in dB, relative to the volume. Default 0. */
  readonly gainDb?: number;
  /** Pitch, in semitones. Default 0. */
  readonly semitones?: number;
}

/** A moment that stays silent on purpose, and why. */
export interface IntentionalSilence {
  readonly moment: string;
  readonly because: string;
}

/** The project's sound map: each movement, and the silences. */
export interface SoundMap<Movement extends string = string> {
  readonly definitions: readonly SoundDefinition<Movement>[];
  readonly silences?: readonly IntentionalSilence[];
}

export interface SoundPreferences {
  readonly muted: boolean;
  /** From 0 to 1. */
  readonly volume: number;
}

/** Where the preferences are remembered: the browser's `localStorage`, or anything like it. */
export interface PreferenceStorage {
  read(key: string): string | null;
  write(key: string, value: string): void;
}

/** One sound to play, as the engine receives it. */
export interface PlayRequest {
  readonly source: SoundSource;
  /** Linear gain (volume × the definition's dB × the variation). */
  readonly gain: number;
  /** Playback rate (the definition's semitones, the note's and the variation). */
  readonly rate: number;
  /** Seconds from now. */
  readonly delayS: number;
}

/** What actually makes the sound. The browser one is `createWebAudioEngine`. */
export interface AudioEngine {
  /** Called on the first interaction: resume the audio and load the files. */
  unlock(sources: readonly SoundSource[]): Promise<void>;
  play(request: PlayRequest): void;
}

/** One note of a sequence: a step in pitch and a delay. */
export interface SoundNote {
  readonly semitones?: number;
  readonly delayS?: number;
}

export interface PlayOptions {
  /**
   * Several notes in one go (a cascade, an arpeggio), all checked once by the
   * rules. Default: one note.
   */
  readonly notes?: readonly SoundNote[];
}

/** Why `play()` stayed silent. */
export type SilenceReason =
  | 'before-first-interaction'
  | 'muted'
  | 'volume-zero'
  | 'microphone-open'
  | 'reduced-motion'
  | 'repeated'
  | 'unknown-movement';

export type PlayResult =
  | { readonly kind: 'played'; readonly requests: readonly PlayRequest[] }
  | { readonly kind: 'silent'; readonly reason: SilenceReason };

export interface SoundLayerOptions<Movement extends string = string> {
  readonly pack: SoundPack;
  readonly map: SoundMap<Movement>;
  readonly engine: AudioEngine;
  readonly storage: PreferenceStorage;
  /** The key the preferences are stored under. Default `storytype.sounds`. */
  readonly storageKey?: string;
  readonly prefersReducedMotion?: () => boolean;
  /** The volume before the person chooses one. Default 0.6. */
  readonly defaultVolume?: number;
  /** For tests: the source of randomness and of time (ms). */
  readonly random?: () => number;
  readonly now?: () => number;
}

/** Called with the new preferences whenever they change. */
export type PreferencesListener = (preferences: SoundPreferences) => void;

/** The sound layer of an interface. */
export interface SoundLayer<Movement extends string = string> {
  /** Lets sound out, from the first interaction on. */
  unlock(): Promise<void>;
  readonly unlocked: boolean;
  /** Plays the movement's sound, or says why it stayed silent. */
  play(movement: Movement, options?: PlayOptions): PlayResult;
  /** While a microphone listens, nothing plays. */
  setMicrophoneOpen(open: boolean): void;
  mute(muted: boolean): void;
  toggleMuted(): void;
  setVolume(volume: number): void;
  preferences(): SoundPreferences;
  /** Follows the preferences (for a mute button, a volume slider). Returns the unsubscribe. */
  subscribe(listener: PreferencesListener): () => void;
  /** The project's map, to document or inspect. */
  readonly map: SoundMap<Movement>;
}
