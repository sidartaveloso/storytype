import type { SimulatedBrand, SimulatedSoundControl } from '../../../utils/simulated-product';

/**
 * ReceivedSms — a conversation in a messages app, as a text message arrives:
 * the sender, the bubbles, and the one-time code in bold, easy to read.
 */
export interface ReceivedSmsType {
  models: ReceivedSmsModels;
  props: ReceivedSmsProps;
  emits: ReceivedSmsEmits;
}

export interface ReceivedSmsModels {}

/** A message as it arrived. */
export interface SmsMessage {
  id: string;
  text: string;
  /** When it arrived, in milliseconds since 1970. */
  at: number;
}

/** The texts of the app. All default to English. */
export interface ReceivedSmsLabels {
  /** Default `Messages`, or the brand's name. */
  title: string;
  /** Before the time of a message. Default `Text message`. */
  kind: string;
  /** Said when a code is tapped. Default `Copied`. */
  copied: string;
}

export interface ReceivedSmsProps {
  /** Who sends: a name or a short number. */
  from: string;
  /** Oldest first. A new one at the end arrives with a sound and a pop. */
  messages: SmsMessage[];
  /** The language of the times. Default `en-US`. */
  locale?: string;
  /** The time zone of the times. Default: the browser's. */
  timeZone?: string;
  /** Shows the codes in bold, as phones do. Default `true`. */
  highlightCodes?: boolean;
  brand?: SimulatedBrand;
  labels?: Partial<ReceivedSmsLabels>;
  /** Plays `message-arrived`. */
  sounds?: SimulatedSoundControl;
  /** Default `false`. */
  muted?: boolean;
}

/** `code-click`: the person tapped a code in a message. */
export type ReceivedSmsEmits = (e: 'code-click', code: string, message: SmsMessage) => void;

export interface ReceivedSmsSlots {}
