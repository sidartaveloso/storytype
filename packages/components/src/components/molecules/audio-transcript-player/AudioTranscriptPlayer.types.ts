/**
 * AudioTranscriptPlayer — a recording with its transcript: play and pause,
 * back and forward a few seconds, the speed, the progress bar, and the
 * transcript, whose current line follows the audio. A line takes the audio
 * to where it starts.
 */
export interface AudioTranscriptPlayerType {
  models: AudioTranscriptPlayerModels;
  props: AudioTranscriptPlayerProps;
  emits: AudioTranscriptPlayerEmits;
}

export interface AudioTranscriptPlayerModels {
  /** The id of the line playing. */
  current: string | undefined;
}

/** A line of the transcript: who says what, from which second. */
export interface TranscriptLine {
  readonly id: string;
  /** Where the line starts, in seconds. The lines come in order of start. */
  readonly start: number;
  readonly text: string;
  /** Who says it. */
  readonly speaker?: string;
}

/** The texts of the player. All of them default to English. */
export interface AudioTranscriptPlayerLabels {
  /** The accessible name of the player. Default `Audio player`. */
  player: string;
  play: string;
  pause: string;
  /** From the seconds skipped. Default `Back 15 seconds`. */
  back: (seconds: number) => string;
  /** From the seconds skipped. Default `Forward 15 seconds`. */
  forward: (seconds: number) => string;
  /** The speed button, from the current speed. Default `Speed 1×`. */
  speed: (rate: number) => string;
  /** The progress bar. Default `Position`. */
  position: string;
  /** The transcript list. Default `Transcript`. */
  transcript: string;
  /** A line, for assistive technology, from its start and text. Default `Play from 0:12`. */
  playFrom: (time: string) => string;
}

export interface AudioTranscriptPlayerProps {
  /** The address of the recording. */
  src: string;
  lines: readonly TranscriptLine[];
  /** The id of the line playing (`v-model:current`). */
  current?: string;
  /** Where to start, in seconds (the point kept in the address). */
  initialTime?: number;
  /** How many seconds the back and forward buttons skip. Default 15. */
  skip?: number;
  /** The speeds the speed button cycles through. Default `[1, 1.25, 1.5, 0.75]`. */
  speeds?: readonly number[];
  labels?: Partial<AudioTranscriptPlayerLabels>;
}

export interface AudioTranscriptPlayerEmits {
  /** The line playing changed. */
  (e: 'update:current', id: string | undefined): void;
  /** The audio moved; the time, in seconds. */
  (e: 'time', seconds: number): void;
  (e: 'play'): void;
  (e: 'pause'): void;
  (e: 'ended'): void;
  /** The person moved the audio (a line, the bar, back or forward); where to. */
  (e: 'seek', seconds: number): void;
}

export interface AudioTranscriptPlayerSlots {
  /** How a line reads. Default: the speaker and the text. */
  line?: (props: { line: TranscriptLine; current: boolean; said: boolean }) => unknown;
}

/** What the player offers to the component around it. */
export interface AudioTranscriptPlayerExposed {
  play(): void;
  pause(): void;
  seek(seconds: number): void;
}

/** `0:07`, `3:42`, `1:02:05`. */
export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export const DEFAULT_AUDIO_TRANSCRIPT_PLAYER_LABELS: AudioTranscriptPlayerLabels = {
  player: 'Audio player',
  play: 'Play',
  pause: 'Pause',
  back: seconds => `Back ${seconds} seconds`,
  forward: seconds => `Forward ${seconds} seconds`,
  speed: rate => `Speed ${rate}×`,
  position: 'Position',
  transcript: 'Transcript',
  playFrom: time => `Play from ${time}`,
};
