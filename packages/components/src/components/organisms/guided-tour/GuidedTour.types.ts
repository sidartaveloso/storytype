/**
 * GuidedTour — a tour that lights up one area of the screen at a time, with a
 * balloon that says what the area is for: a title, one or more paragraphs,
 * the position (`2 of 5`), back, next and close. It waits for the person on
 * every step: no automatic advance, no countdown.
 *
 * The words come from the app, in a script per kind of person; the component
 * only has its labels, which the app can replace. The tour crosses screens:
 * a step of another screen asks the app to go there (`navigate`), and the
 * tour carries on from where it stopped once that screen is shown.
 *
 * It opens on its own on the first visit and remembers, in the browser, under
 * one key per tour, that the person has seen it: whoever closes or finishes
 * it does not get it again on their own. It can be seen again at any moment
 * (`v-model:open` or `start()`).
 */
export interface GuidedTourType {
  models: GuidedTourModels;
  props: GuidedTourProps;
  emits: GuidedTourEmits;
}

export interface GuidedTourModels {
  /** The tour is running: on screen, or waiting for the app to show the screen of the next step. */
  open: boolean;
}

/** One step of a script. */
export interface GuidedTourStep {
  /**
   * The screen the step happens on, as the app names it (a route name, say).
   * Left out, the step happens on whatever screen the tour is on.
   */
  readonly screen?: string;
  /**
   * The CSS selector of the area to light up. Left out, the balloon shows in
   * the middle of the screen, with nothing lit. The heading of the section
   * right above the target (and the paragraphs between them) lights up with it.
   * A step whose target is not on the screen is skipped.
   */
  readonly target?: string;
  readonly title: string;
  /** One or more paragraphs. */
  readonly text: string | readonly string[];
  /**
   * The CSS selector of a button to press before the step, like the one of a
   * menu that opens to show an item of it. The button lights up with the target.
   */
  readonly open?: string;
  /** The label of the next button on this step, in place of the default. */
  readonly nextLabel?: string;
}

/** The script of a tour, for one kind of person. */
export interface GuidedTourScript {
  /**
   * Identifies the tour: the browser remembers it under this id. Lowercase
   * letters, digits and hyphens (`onboarding-manager`).
   */
  readonly id: string;
  /** The screen on which the tour opens on its own, on the first visit. Left out, any screen. */
  readonly startScreen?: string;
  readonly steps: readonly GuidedTourStep[];
}

/** How a tour ended: the last step was done, or the person closed it before. */
export type GuidedTourOutcome = 'completed' | 'skipped';

/** What `finish` reports. */
export interface GuidedTourFinish {
  readonly outcome: GuidedTourOutcome;
  /** The step the tour was on, from zero. */
  readonly step: number;
  /** The screen the tour was started on, so the app can take the person back there. */
  readonly startScreen?: string;
}

/** What `navigate` asks the app: show this screen, and the tour goes on from this step. */
export interface GuidedTourNavigation {
  readonly screen: string;
  /** The step that waits for the screen, from zero. */
  readonly step: number;
}

/** What the browser keeps of a tour. */
export interface GuidedTourMemory {
  /** The person has closed or finished the tour: it does not open on its own again. */
  readonly seen: boolean;
  readonly outcome?: GuidedTourOutcome;
}

/** Where the browser keeps what the person has seen: `localStorage`, or anything with its two methods. */
export type GuidedTourStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** The texts of the balloon. All of them default to English. */
export interface GuidedTourLabels {
  /** Default `Back`. */
  previous: string;
  /** Default `Next`. */
  next: string;
  /** The next button when the next step is on another screen. Default `Continue`. */
  continue: string;
  /** The next button on the last step. Default `Finish`. */
  finish: string;
  /** The accessible name of the close button. Default `Close the tour`. */
  close: string;
}

export interface GuidedTourProps {
  /** The script to run. */
  script: GuidedTourScript;
  /**
   * The screen being shown, as the steps name it. The steps of another screen
   * make the tour ask the app to go there.
   */
  screen?: string;
  /** Opens on its own on the first visit (to `script.startScreen`, when it has one). Default `true`. */
  autoStart?: boolean;
  labels?: Partial<GuidedTourLabels>;
  /** The position text, from the current step (from one) and the total. Default `2 of 5`. */
  formatPosition?: (current: number, total: number) => string;
  /**
   * Where the browser keeps what the person has seen. Default `localStorage`;
   * `null` keeps nothing, so the tour opens on its own on every visit.
   */
  storage?: GuidedTourStorage | null;
  /**
   * How long, in milliseconds, a step waits for its target to show up (a
   * screen still loading, a menu still opening) before it is skipped. Default `1500`.
   */
  targetTimeout?: number;
  /**
   * The CSS selector of a header fixed at the top, which the lit area must not
   * go under. Default `.q-header`, the header of a Quasar layout.
   */
  fixedHeader?: string;
  /** Where the tour is drawn. Default `body`; `null` draws it in place. */
  teleportTo?: string | null;
}

export interface GuidedTourEmits {
  (e: 'update:open', open: boolean): void;
  /** A step is on screen. */
  (e: 'step', index: number, step: GuidedTourStep): void;
  /** The next step is on another screen: the app shows it, and the tour goes on there. */
  (e: 'navigate', navigation: GuidedTourNavigation): void;
  /** The tour has ended. */
  (e: 'finish', finish: GuidedTourFinish): void;
}

/** What the component exposes, through a template ref. */
export interface GuidedTourExposed {
  /** Starts the tour at a step; left out, at the first step of the screen being shown. */
  start: (step?: number) => void;
  /** Closes the tour, as the close button does. */
  close: () => void;
}

/** A step whose target, or whose button to press, is not on the screen. */
export interface GuidedTourMissingTarget {
  /** The step, from zero. */
  readonly index: number;
  readonly title: string;
  /** The selector that found nothing. */
  readonly selector: string;
  /** `target` for the area to light up, `open` for the button to press. */
  readonly kind: 'target' | 'open';
}

export interface FindMissingTourTargetsOptions {
  /** The screen, as the steps name it. Left out, only the steps that name no screen are checked. */
  readonly screen?: string;
  /** Where to look. Default `document`. */
  readonly root?: ParentNode;
}

/** A tour waiting for the app to show the screen of its next step. */
export interface HeldGuidedTour {
  readonly screen: string;
  readonly step: number;
  readonly startScreen?: string;
  readonly heldAt: number;
}

/** A rectangle on the screen, in pixels from the top left of the viewport. */
export interface GuidedTourBox {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly height: number;
}

export interface GuidedTourSize {
  readonly width: number;
  readonly height: number;
}

/** Where the lit area and the balloon go. Without a lit area, the balloon is in the middle. */
export interface GuidedTourLayout {
  readonly spotlight: GuidedTourBox | null;
  readonly balloon: { readonly top: number; readonly left: number };
}

export const DEFAULT_GUIDED_TOUR_LABELS: GuidedTourLabels = {
  previous: 'Back',
  next: 'Next',
  continue: 'Continue',
  finish: 'Finish',
  close: 'Close the tour',
};

/** The browser keeps a tour under this prefix and its id. */
export const GUIDED_TOUR_STORAGE_PREFIX = 'guided-tour:';
