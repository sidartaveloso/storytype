/*
 * One level for the whole catalogue: each sound is measured (EBU R128
 * integrated loudness and true peak, with ffmpeg's ebur128) and brought to
 * the same loudness, never above the peak ceiling. Pure: the script runs
 * ffmpeg with these arguments.
 */

/** The loudness every sound is brought to, in LUFS: the level of the earshot 0.4.0 clips. */
export const TARGET_LUFS = -21;

/** No sound peaks above this, in dBFS (true peak). */
export const PEAK_CEILING_DB = -1;

/** The quality of the MP3 encoding: LAME VBR 4, as earshot's site encodes. */
export const VBR_QUALITY = '4';

export interface Level {
  /** Integrated loudness, in LUFS. */
  readonly lufs: number;
  /** True peak, in dBFS. */
  readonly peakDb: number;
}

/**
 * The ffmpeg arguments that measure a sound. A short sound is padded with
 * half a second of silence, so it fills a measuring block; silence does not
 * count in the integrated loudness.
 */
export const measureArguments = (path: string): string[] => [
  '-nostats',
  '-hide_banner',
  '-f',
  'mp3',
  '-i',
  path,
  '-af',
  'apad=pad_dur=0.5,ebur128=peak=true',
  '-f',
  'null',
  '-',
];

/** Reads ffmpeg's ebur128 summary. */
export function parseLevel(output: string): Level {
  const summary = output.slice(output.lastIndexOf('Summary:'));
  const read = (value: string | undefined): number =>
    value === '-inf' ? Number.NEGATIVE_INFINITY : Number(value);
  const lufs = read(summary.match(/I:\s+(-?[\d.]+|-inf)\s+LUFS/)?.[1]);
  const peakDb = read(summary.match(/Peak:\s+(-?[\d.]+|-inf)\s+dBFS/)?.[1]);
  if (Number.isNaN(lufs) || Number.isNaN(peakDb)) throw new Error('no ebur128 summary to read');
  return { lufs, peakDb };
}

/**
 * The gain, in dB, that brings a sound to the target without passing the
 * ceiling, to the tenth of a dB. A silent sound is left as it is.
 */
export function gainFor(level: Level, target = TARGET_LUFS, ceiling = PEAK_CEILING_DB): number {
  if (!Number.isFinite(level.lufs) || !Number.isFinite(level.peakDb)) return 0;
  const gain = Math.min(target - level.lufs, ceiling - level.peakDb);
  return Math.round(gain * 10) / 10;
}

/** The ffmpeg arguments that apply the gain and encode the MP3, with no metadata, the same bytes on every run. */
export const encodeArguments = (source: string, gainDb: number, target: string): string[] => [
  '-hide_banner',
  '-loglevel',
  'error',
  '-y',
  '-f',
  'mp3',
  '-i',
  source,
  '-af',
  `volume=${gainDb}dB`,
  '-map_metadata',
  '-1',
  '-fflags',
  '+bitexact',
  '-flags:a',
  '+bitexact',
  '-c:a',
  'libmp3lame',
  '-q:a',
  VBR_QUALITY,
  target,
];
