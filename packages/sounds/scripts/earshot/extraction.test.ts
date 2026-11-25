import { describe, expect, it } from 'vitest';
import { extractionPlan, ffmpegArguments } from './extraction';
import type { SiteCatalogue } from './extraction.types';

const CATALOGUE: SiteCatalogue = {
  earshot: '0.4.0',
  bank: 'test',
  sounds: [
    { id: 'swipe/paper', sprite: { file: 'sprites/swipe.mp3', offset_s: 1.23456, length_s: 0.8 } },
    { id: 'toggle/on', sprite: { file: 'sprites/toggle.mp3', offset_s: 0, length_s: 0.3 } },
  ],
};

describe('extractionPlan', () => {
  it('takes each clip from its sprite, rounded to the tenth of a millisecond', () => {
    expect(extractionPlan(CATALOGUE, [{ id: 'swipe/paper', file: 'swipe-paper.mp3' }])).toEqual([
      {
        id: 'swipe/paper',
        sprite: 'sprites/swipe.mp3',
        file: 'swipe-paper.mp3',
        startS: 1.2346,
        durationS: 0.8,
        fadeS: 0,
      },
    ]);
  });

  it('cuts a clip shorter when asked, with a fade at the end', () => {
    const [step] = extractionPlan(CATALOGUE, [
      { id: 'swipe/paper', file: 'swipe-paper.mp3', maxDurationS: 0.5 },
    ]);
    expect(step).toMatchObject({ durationS: 0.5, fadeS: 0.25 });
  });

  it('refuses a recording and a sound the catalogue does not have', () => {
    expect(() => extractionPlan(CATALOGUE, [{ id: 'fit/clap', file: 'fit-clap.mp3' }])).toThrow(
      'recording'
    );
    expect(() => extractionPlan(CATALOGUE, [{ id: 'nope/none', file: 'nope-none.mp3' }])).toThrow(
      'no sound nope/none'
    );
  });
});

describe('ffmpegArguments', () => {
  it('trims, fades when cut, drops metadata and encodes at 96 kbps', () => {
    const args = ffmpegArguments(
      {
        id: 'swipe/paper',
        sprite: 's.mp3',
        file: 'f.mp3',
        startS: 1.2,
        durationS: 0.5,
        fadeS: 0.25,
      },
      '/cache/s.mp3',
      '/out/f.mp3'
    );
    expect(args).toContain(
      'atrim=start=1.2:duration=0.5,asetpts=PTS-STARTPTS,afade=t=out:st=0.25:d=0.25'
    );
    expect(args.slice(-7, -1)).toEqual([
      '-map_metadata',
      '-1',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '96k',
    ]);
    expect(args.at(-1)).toBe('/out/f.mp3');
  });
});
