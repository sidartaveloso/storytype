/** An earshot sound id, as earshot names it: `family/name`. */
export type EarshotId = `${string}/${string}`;

import type { SoundCredit } from '../sound-layer/sound-layer.types';

/** A clip of the catalogue: its earshot id, its file in `files/earshot` and who made it. */
export interface EarshotSound {
  readonly id: EarshotId;
  readonly file: string;
  readonly credit: SoundCredit;
  /** Cut shorter than earshot's own length, in seconds (with a fade). */
  readonly maxDurationS?: number;
}
