import type { SimulatedBrand, SimulatedSoundControl } from '../../../utils/simulated-product';

/**
 * ReceivedEmail — an e-mail open in a mail app, as it arrived: the sender, the
 * subject, the text, and the link or the code the flow depends on.
 */
export interface ReceivedEmailType {
  models: ReceivedEmailModels;
  props: ReceivedEmailProps;
  emits: ReceivedEmailEmits;
}

export interface ReceivedEmailModels {}

export interface EmailAddress {
  name?: string;
  address: string;
}

/** A link the e-mail offers as a button: "Confirm", "Reset the password". */
export interface EmailAction {
  label: string;
  href: string;
}

export interface EmailMessage {
  id: string;
  from: EmailAddress;
  to: EmailAddress;
  subject: string;
  /** Plain text; a blank line starts a new paragraph. */
  body: string;
  /** When it arrived, in milliseconds since 1970. */
  at: number;
  actions?: EmailAction[];
}

/** The texts of the app. All default to English. */
export interface ReceivedEmailLabels {
  /** Default `Mail`, or the brand's name. */
  title: string;
  /** Before the recipient. Default `to`. */
  to: string;
}

export interface ReceivedEmailProps {
  email: EmailMessage;
  /** The language of the date. Default `en-US`. */
  locale?: string;
  timeZone?: string;
  /** Shows the codes in the text in bold. Default `true`. */
  highlightCodes?: boolean;
  brand?: SimulatedBrand;
  labels?: Partial<ReceivedEmailLabels>;
  /** Plays `message-arrived` when another e-mail comes in. */
  sounds?: SimulatedSoundControl;
  /** Default `false`. */
  muted?: boolean;
}

/** `action`: a button of the e-mail was tapped; the link is not followed. */
export type ReceivedEmailEmits = (e: 'action', action: EmailAction) => void;

export interface ReceivedEmailSlots {}
