/** An invented brand, to show a component dressed in someone else's colours. */
export interface Brand {
  readonly id: string;
  readonly name: string;
  /** One line on who the brand is, for the switcher. */
  readonly tagline: string;
  /** The main colour: buttons, selection, the Quasar brand. */
  readonly primary: string;
  /** The dark panel and the text on it. */
  readonly panel: string;
  readonly onPanel: string;
  /** Attention on the dark panel: the alerting counters. */
  readonly alert: string;
  /** Attention on a light background: the text of an error box. */
  readonly alertOnLight: string;
  /** Healthy and informative states. */
  readonly success: string;
  readonly info: string;
  /** The font stack. */
  readonly font: string;
}
