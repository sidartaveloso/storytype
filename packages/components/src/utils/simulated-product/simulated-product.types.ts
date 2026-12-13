/**
 * What the simulators of products from outside share — the authenticator app,
 * the messages app, the mail app and the phone around them. They are neutral
 * by default: whoever uses them brings the name, the icon and the colour.
 */

/**
 * The brand of a simulated product. Neutral by default ("Authenticator",
 * "Messages"); a project may write the name of a real product or one that only
 * hints at it. Storytype ships no third-party brand.
 */
export interface SimulatedBrand {
  /** The product's name, in the header and the notification. */
  name?: string;
  /** A short mark: an emoji, one or two letters, or the URL of an image. */
  icon?: string;
  /** The accent colour, any CSS colour. */
  color?: string;
  /** The colour of what sits on the accent. Default white. */
  onColor?: string;
}

/** The moments a simulated product makes a sound. */
export type SimulatedProductSound = 'message-arrived' | 'code-changed' | 'period-ending';

/**
 * What a simulator needs from a sound layer: one method. The layer of
 * `@storytype/sounds` (`createSoundLayer`) has it, and keeps the volume and the
 * mute; any object with `play` will do.
 */
export interface SimulatedSoundControl {
  play(movement: SimulatedProductSound): unknown;
}

/**
 * The clock of a simulator, in milliseconds since 1970. Injected, so a
 * demonstration can move time forward: the code changes, the message arrives.
 */
export type SimulatedClock = () => number;
