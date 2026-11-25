/** What the Web Audio engine needs from the world; the browser's by default. */
export interface WebAudioEngineOptions {
  /** Creates the audio context, on the first interaction. */
  readonly createContext?: () => AudioContext;
  /** Fetches the bytes of a sound file. */
  readonly fetch?: (url: string) => Promise<ArrayBuffer>;
  /** Told when a sound could not be played (a file missing, a recipe that threw). */
  readonly warn?: (source: string, error: unknown) => void;
}
