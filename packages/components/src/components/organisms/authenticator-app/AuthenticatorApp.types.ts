import type {
  SimulatedBrand,
  SimulatedClock,
  SimulatedSoundControl,
} from '../../../utils/simulated-product';
import type { TotpOptions } from '../../../utils/totp';

/**
 * AuthenticatorApp — an authenticator app that works: it receives the secret
 * the demonstrated system generated and shows the six-digit code of the open
 * standard (TOTP, RFC 6238), counting down the period and changing the code at
 * its end. The clock is injected, so a demonstration can move time forward.
 */
export interface AuthenticatorAppType {
  models: AuthenticatorAppModels;
  props: AuthenticatorAppProps;
  emits: AuthenticatorAppEmits;
}

export interface AuthenticatorAppModels {}

/** One account in the app: who issued it, whose it is, and the shared secret. */
export interface AuthenticatorAccount {
  id: string;
  /** The system that issued the secret, as it named itself. */
  issuer: string;
  /** The person's account there, usually the e-mail. */
  account: string;
  /** The shared secret, in Base32, as the setup screen gave it. */
  secret: string;
  /** Period and digits, when not 30 s and 6. */
  options?: Pick<TotpOptions, 'period' | 'digits'>;
}

/** The texts of the app. All default to English. */
export interface AuthenticatorAppLabels {
  /** Default `Authenticator`, or the brand's name. */
  title: string;
  /** Read by screen readers before the seconds. Default `Changes in`. */
  changesIn: string;
  /** Under an account with no secret. Default `No accounts yet`. */
  empty: string;
  /** Said when a code is tapped. Default `Copied`. */
  copied: string;
}

export interface AuthenticatorAppProps {
  accounts: AuthenticatorAccount[];
  /** The clock read on every tick, in milliseconds since 1970. Default `Date.now`. */
  clock?: SimulatedClock;
  /** A fixed moment instead of a clock: no ticking. */
  now?: number;
  /** How often the clock is read, in milliseconds. Default `250`. */
  tickMs?: number;
  /** Neutral by default; a project brings its own. */
  brand?: SimulatedBrand;
  labels?: Partial<AuthenticatorAppLabels>;
  /** Seconds before the change when the code turns to warning. Default `5`. */
  warnAt?: number;
  /** Plays `code-changed` and `period-ending`. */
  sounds?: SimulatedSoundControl;
  /** No sound, even with a layer. Default `false`. */
  muted?: boolean;
}

/**
 * `code-change`: an account's code changed (also on the first reading).
 * `copy`: the person tapped a code.
 */
export type AuthenticatorAppEmits = {
  (e: 'code-change', account: AuthenticatorAccount, code: string): void;
  (e: 'copy', account: AuthenticatorAccount, code: string): void;
};

export interface AuthenticatorAppSlots {}
