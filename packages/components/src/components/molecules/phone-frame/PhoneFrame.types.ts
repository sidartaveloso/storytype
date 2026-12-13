import type { SimulatedBrand } from '../../../utils/simulated-product';

/**
 * PhoneFrame — a phone around whatever is on its screen: an authenticator
 * app, a text message, an e-mail. For demonstrating the part of a flow that
 * happens outside the system being shown.
 */
export interface PhoneFrameType {
  models: PhoneFrameModels;
  props: PhoneFrameProps;
  emits: PhoneFrameEmits;
}

export interface PhoneFrameModels {}

/** A notification that drops from the top of the screen. */
export interface PhoneNotification {
  /** Who sends it: the product's brand. */
  app: SimulatedBrand;
  title: string;
  text: string;
  /** What the phone writes for when: "now", "2 min". Default `now`. */
  when?: string;
}

export interface PhoneFrameProps {
  /** The time on the status bar, as the phone writes it. Default `9:41`. */
  time?: string;
  /** The battery, from 0 to 100. Default `82`. */
  battery?: number;
  /** The colours of the screen. Default `light`. */
  theme?: 'light' | 'dark';
  /** The width of the phone, in pixels; the height follows. Default `300`. */
  width?: number;
  /** A notification over the screen, or none. */
  notification?: PhoneNotification | null;
  /** The accessible name of the phone. Default `Phone`. */
  label?: string;
}

/** `notification-click`: the notification was tapped. */
export type PhoneFrameEmits = (e: 'notification-click') => void;

export interface PhoneFrameSlots {
  /** What is on the screen, below the status bar. */
  default(): unknown;
}
