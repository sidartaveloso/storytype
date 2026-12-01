/**
 * PlaybackControls — previous, the main button (start, pause, resume or
 * replay, by the state), next, and where the playback is (`3 of 10`).
 */
export interface PlaybackControlsType {
  models: PlaybackControlsModels;
  props: PlaybackControlsProps;
  emits: PlaybackControlsEmits;
}

export interface PlaybackControlsModels {}

export const PLAYBACK_STATES = ['stopped', 'playing', 'paused', 'finished', 'closed'] as const;

/**
 * Where the playback is.
 *
 * - `stopped`: not started; the main button starts it.
 * - `playing`: the main button pauses it.
 * - `paused`: the main button resumes it.
 * - `finished`: it reached the end; the main button plays it again.
 * - `closed`: nothing can be played any more; every control is disabled.
 */
export type PlaybackState = (typeof PLAYBACK_STATES)[number];

export const PLAYBACK_COMMANDS = [
  'start',
  'pause',
  'resume',
  'replay',
  'previous',
  'next',
] as const;

export type PlaybackCommand = (typeof PLAYBACK_COMMANDS)[number];

/** The texts of the controls. All of them default to English. */
export interface PlaybackControlsLabels {
  /** Accessible name of the group. */
  group: string;
  /** Accessible name of the previous button. */
  previous: string;
  /** Accessible name of the next button. */
  next: string;
  start: string;
  pause: string;
  resume: string;
  replay: string;
}

export interface PlaybackControlsProps {
  state: PlaybackState;
  /** The current step, from zero. */
  index: number;
  /** How many steps there are. */
  total: number;
  /** Replaces some or all of the texts. */
  labels?: Partial<PlaybackControlsLabels>;
  /** The position text, from the current step (from one) and the total. Default `3 of 10`. */
  formatPosition?: (current: number, total: number) => string;
}

/** `command`: a control was clicked. Never emitted by a disabled control. */
export type PlaybackControlsEmits = (e: 'command', command: PlaybackCommand) => void;

export interface PlaybackControlsSlots {}
