import type { CreditedSound, SoundCredit } from '@storytype/sounds';

/**
 * One sound as the generated data keeps it: its key, earshot's group, what it
 * is in words, its length in seconds, earshot's flags (1 loop, 2 learned from
 * recordings, 4 cut), its file in `files`, the SHA-256 of that file, its
 * recordings (indexes into `recordings`), the earshot version that rendered
 * it, the gain it was given to reach the catalogue's level, and the SHA-256
 * of the file earshot published.
 */
export type EarshotRow = readonly [
  key: string,
  group: string,
  says: string,
  lengthS: number,
  flags: number,
  file: string,
  sha256: string,
  recordings: readonly number[],
  version: string,
  gainDb: number,
  sourceSha256: string,
];

/** The generated data of the catalogue. */
export interface EarshotData {
  /** The loudness every sound was brought to, in LUFS (integrated, EBU R128). */
  readonly targetLufs: number;
  /** earshot's groups, in its order. */
  readonly groups: readonly string[];
  /** The recordings the sounds are made from, with who made them. */
  readonly recordings: readonly SoundCredit[];
  readonly sounds: readonly EarshotRow[];
}

/** A sound of the earshot catalogue. */
export interface EarshotSound extends CreditedSound {
  /**
   * Its key in a pack: earshot's id (`swipe/paper`); a later take of an id
   * already here comes in with its version (`swipe/paper@1.1.0`).
   */
  readonly id: string;
  /** The id earshot gives it: `swipe/paper`. */
  readonly earshotId: string;
  /** The earshot version that rendered it. */
  readonly version: string;
  /** earshot's group: Interface, Film and motion, Everyday things… */
  readonly group: string;
  /** The family, the part of the id before the slash: `swipe`. */
  readonly family: string;
  /** What it is, in earshot's words. */
  readonly says: string;
  readonly lengthS: number;
  /** A bed or a music loop, about 6 s, meant to repeat. */
  readonly loop: boolean;
  /** Made from recordings: its credits name who recorded them. */
  readonly learned: boolean;
  /** Its file, under `files`: `swipe-paper.mp3`. */
  readonly file: string;
  readonly sha256: string;
  /** The gain it was given to reach the catalogue's level, in dB. */
  readonly gainDb: number;
}

export interface EarshotPackOptions {
  /** Only these sounds, by key. Default: every sound. */
  readonly ids?: Iterable<string>;
}
