import type { SoundCredit } from '../sound-layer/sound-layer.types';

/**
 * A sound with the credits of who made it, for the sounds that came from
 * someone else's work: the earshot catalogue of `@storytype/sounds-earshot`,
 * or any other.
 */
export interface CreditedSound {
  /** The key the sound has in a pack. */
  readonly id: string;
  /** Who made it: one credit per work, the first one its author's. */
  readonly credits: readonly SoundCredit[];
}
