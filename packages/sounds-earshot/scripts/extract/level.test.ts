import { describe, expect, it } from 'vitest';
import {
  encodeArguments,
  gainFor,
  measureArguments,
  PEAK_CEILING_DB,
  parseLevel,
  TARGET_LUFS,
} from './level';

const SUMMARY = `[Parsed_ebur128_1 @ 0x1] Summary:

  Integrated loudness:
    I:         -17.2 LUFS
    Threshold: -27.4 LUFS

  Loudness range:
    LRA:         0.0 LU

  True peak:
    Peak:       -0.9 dBFS`;

describe('one level for the catalogue', () => {
  it('reads the integrated loudness and the true peak of ffmpeg’s summary', () => {
    expect(parseLevel(SUMMARY)).toEqual({ lufs: -17.2, peakDb: -0.9 });
    expect(() => parseLevel('no summary')).toThrow(/ebur128/);
    expect(parseLevel('Summary:\n    I:         -inf LUFS\n    Peak:       -inf dBFS')).toEqual({
      lufs: Number.NEGATIVE_INFINITY,
      peakDb: Number.NEGATIVE_INFINITY,
    });
  });

  it('brings a sound to the target, to the tenth of a dB', () => {
    expect(TARGET_LUFS).toBe(-21);
    expect(gainFor({ lufs: -17.2, peakDb: -0.9 })).toBe(-3.8);
    expect(gainFor({ lufs: -25, peakDb: -12 })).toBe(4);
  });

  it('never above the ceiling: a quiet sound with a high peak is raised only that far', () => {
    expect(PEAK_CEILING_DB).toBe(-1);
    expect(gainFor({ lufs: -24.3, peakDb: -0.8 })).toBe(-0.2);
  });

  it('leaves silence as it is', () => {
    expect(gainFor({ lufs: Number.NEGATIVE_INFINITY, peakDb: Number.NEGATIVE_INFINITY })).toBe(0);
  });

  it('measures with short sounds padded, and encodes with the gain, no metadata', () => {
    expect(measureArguments('a.mp3')).toContain('apad=pad_dur=0.5,ebur128=peak=true');
    const encode = encodeArguments('a.mp3', -3.8, 'b.mp3');
    expect(encode).toContain('volume=-3.8dB');
    expect(
      encode.slice(encode.indexOf('-map_metadata'), encode.indexOf('-map_metadata') + 2)
    ).toEqual(['-map_metadata', '-1']);
    expect(encode.at(-1)).toBe('b.mp3');
  });
});
