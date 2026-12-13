import type { Ref } from 'vue';
import type { SimulatedClock } from '../../utils/simulated-product';

export interface UseSimulatedClockOptions {
  /** A fixed moment, in milliseconds since 1970: no ticking, for captures and tests. */
  now?: () => number | undefined;
  /** The clock read on every tick. Default `Date.now`. */
  clock?: () => SimulatedClock | undefined;
  /** How often the clock is read, in milliseconds. Default `250`. */
  tickMs?: number;
}

export interface UseSimulatedClock {
  /** The moment on screen. */
  time: Readonly<Ref<number>>;
  /** Reads the clock now, without waiting for the next tick. */
  refresh(): void;
}
