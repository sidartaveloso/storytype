/**
 * TOTP (RFC 6238): the six-digit code of an authenticator app. Everything here
 * is pure and synchronous, so a component can render the code on every tick
 * and a story can move a fake clock and see the code change on the spot.
 */

/** The hash of the HMAC. Authenticator apps use SHA-1 almost always. */
export type TotpAlgorithm = 'SHA-1';

export interface TotpOptions {
  /** Seconds each code lives. Default `30`. */
  period?: number;
  /** Digits of the code. Default `6`. */
  digits?: number;
  /** Default `SHA-1`. */
  algorithm?: TotpAlgorithm;
  /** Unix time, in seconds, the counting starts from. Default `0`. */
  epoch?: number;
}

/** The code shown at a moment, with where it is in its period. */
export interface TotpReading {
  code: string;
  /** The period's index since the epoch (the HOTP counter). */
  counter: number;
  /** Whole seconds left until the next code, from `period` down to `1`. */
  secondsLeft: number;
  /** How much of the period is gone, from `0` to just under `1`. */
  progress: number;
}

/** Why a typed code was refused, or `ok`. */
export type TotpVerdict =
  | { ok: true; drift: number }
  | { ok: false; reason: 'malformed' | 'expired' | 'wrong' };

export interface TotpVerifyOptions extends TotpOptions {
  /**
   * Periods before and after the current one that still count, for clocks a
   * little apart. Default `0`: only the code on screen now.
   */
  window?: number;
  /**
   * How many periods back a code is recognised as expired rather than wrong,
   * so the system can say "this code expired". Default `2`.
   */
  expiredLookback?: number;
}
