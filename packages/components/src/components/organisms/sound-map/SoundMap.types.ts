import type { SoundToggleLabels } from '../../atoms/sound-toggle/SoundToggle.types';

/**
 * SoundMap — the map of an interface's sounds, to hear and to review. Each
 * movement with its sound, why it sounds like that and what the screen shows
 * at the same time; the steps of a movement that has several; the moments that
 * stay silent on purpose; and who made the sounds that came from someone
 * else's work. A button plays one sound, another plays them all in sequence,
 * the row that sounds highlighted and kept in view.
 */
export interface SoundMapType {
  models: SoundMapModels;
  props: SoundMapProps;
  emits: SoundMapEmits;
}

export interface SoundMapModels {
  /**
   * Shows a "Reduced motion" switch, to hear the difference: bind it to the
   * layer's `prefersReducedMotion`. Left unbound, the switch does not show.
   */
  reducedMotion?: boolean;
}

/** What one `play()` gave: it played, or why it stayed silent. */
export type SoundMapPlayResult =
  | { readonly kind: 'played' }
  | { readonly kind: 'silent'; readonly reason: string };

/** What the sound layer reports to whoever follows it. */
export interface SoundMapPreferences {
  readonly muted: boolean;
  /** From 0 to 1. */
  readonly volume: number;
}

/**
 * What the map needs from a sound layer. The one from `@storytype/sounds` has
 * it; so can any object with these methods.
 */
export interface SoundMapControl {
  play(movement: string): SoundMapPlayResult;
  preferences(): SoundMapPreferences;
  subscribe(listener: (preferences: SoundMapPreferences) => void): () => void;
  toggleMuted(): void;
  setVolume(volume: number): void;
}

/** The two natures of a movement: a `gesture` follows the hand, a `milestone` marks what happened. */
export type SoundMapNature = 'gesture' | 'milestone';

/**
 * One movement of the map. A definition of the sound layer already is one;
 * `label` and `where` add the words a person reads. In a catalogue of sounds,
 * the row is the sound itself: its intent says what it suits, and the nature
 * and the visual cue can be left out.
 */
export interface SoundMapEntry {
  readonly movement: string;
  /** The name shown. Default: the movement. */
  readonly label?: string;
  /** Where in the interface it plays. */
  readonly where?: string;
  /** The sounds it plays, by id. */
  readonly sounds?: readonly string[];
  /** Why this sound: what it should make the person feel or understand. */
  readonly intent?: string;
  readonly nature?: SoundMapNature;
  /** What the screen shows at the same time. */
  readonly visualCue?: string;
}

export const SOUND_MAP_LAYOUTS = ['list', 'grid'] as const;

export type SoundMapLayout = (typeof SOUND_MAP_LAYOUTS)[number];

/** A group of rows: a material, a family, a part of the interface. */
export interface SoundMapGroup {
  readonly title: string;
  readonly description?: string;
  /** Its rows, by movement, in this order. */
  readonly movements: readonly string[];
}

/** One step of a sequence. Without a movement, the step is silent on purpose. */
export interface SoundMapStep {
  /** What happens in this step. */
  readonly caption: string;
  readonly movement?: string;
}

/** A movement made of steps, heard one after the other: a routine, an onboarding, a recipe. */
export interface SoundMapSequence {
  readonly title: string;
  readonly description?: string;
  readonly steps: readonly SoundMapStep[];
}

/** A moment that stays silent on purpose, and why. */
export interface SoundMapSilence {
  readonly moment: string;
  readonly because: string;
}

/**
 * Who made sounds the map uses. A `SoundCredit` of `@storytype/sounds` already
 * is one: give the map the credits of the sounds it plays (`creditsFor`).
 */
export interface SoundMapCredit {
  readonly author: string;
  /** The work the sounds come from. */
  readonly work: string;
  readonly license: string;
  /** The work's repository. */
  readonly url: string;
  /** The work's site, when it has one. */
  readonly site?: string;
}

/** The texts of the map. All of them default to English. */
export interface SoundMapLabels extends SoundToggleLabels {
  playAll: string;
  stop: string;
  /** The play button of one row, before its label: "Play: Save". */
  play: string;
  /** The play button of a group or a sequence. */
  playGroup: string;
  /** The play button of a sequence. `{count}` is its number of steps. */
  playSteps: string;
  volume: string;
  reducedMotion: string;
  /** While a sequence runs. `{index}`, `{total}` and `{label}`. */
  playing: string;
  /** Before anything plays. `{seconds}` is the interval of the sequence. */
  idle: string;
  /** After one sound. `{label}`. */
  played: string;
  /** After a silence. `{label}` and `{reason}`. */
  silent: string;
  /** A step without a sound. */
  silentStep: string;
  gesture: string;
  milestone: string;
  onScreen: string;
  sequences: string;
  silences: string;
  credits: string;
  /** Before the author of a credit. */
  soundsBy: string;
  /** Between the author and the work. */
  soundsIn: string;
  /** The link to the work's site. */
  site: string;
  /** Why a sound stayed silent, by the reason the layer gives. */
  reasons: Readonly<Record<string, string>>;
}

export interface SoundMapProps {
  sounds: SoundMapControl;
  /** The rows. The definitions of the layer's map are rows already. */
  entries: readonly SoundMapEntry[];
  /** Groups of rows, in order. Rows left out of every group come after them. Default: one list. */
  groups?: readonly SoundMapGroup[];
  sequences?: readonly SoundMapSequence[];
  silences?: readonly SoundMapSilence[];
  credits?: readonly SoundMapCredit[];
  /** `list`: one row under the other. `grid`: rows in columns, for a catalogue. Default `list`. */
  layout?: SoundMapLayout;
  /** Milliseconds between two sounds of "Play all" and of a group. Default 2000. */
  interval?: number;
  /** Milliseconds between two steps of a sequence. Default 1200. */
  stepInterval?: number;
  /** The level of the section headings: 2 for `h2`. A sequence's title is one below. Default 2. */
  headingLevel?: 2 | 3 | 4;
  /** `v-model:reduced-motion`: see `SoundMapModels`. */
  reducedMotion?: boolean;
  labels?: Partial<SoundMapLabels>;
}

/** `play`: a sound was asked for, by a button or a sequence; what the layer said. */
export type SoundMapEmits = {
  (e: 'play', movement: string, result: SoundMapPlayResult): void;
  (e: 'update:reducedMotion', value: boolean): void;
};

export interface SoundMapSlots {}
