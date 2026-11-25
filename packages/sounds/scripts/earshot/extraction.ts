import type { EarshotSound } from '../../src/earshot/earshot.types';
import type { ExtractionStep, SiteCatalogue } from './extraction.types';

/*
 * How the earshot clips are cut from the sprites of earshot's site. Pure:
 * the script (extract-earshot.ts) downloads and runs ffmpeg.
 */

export const SITE_URL = 'https://leonxlnx.github.io/earshot-site/';
export const CATALOGUE_PATH = 'data/sounds.json';
export const BIT_RATE = '96k';

/** The fade at the end of a clip cut shorter than earshot's own length. */
const CUT_FADE_S = 0.25;

const round = (value: number): number => Math.round(value * 10000) / 10000;

/** The `fit/` family comes from recordings, not from code: it stays out. */
const isRecording = (id: string): boolean => id.startsWith('fit/');

/** The clips to cut, in the order of the list; refuses a recording or a sound the catalogue lacks. */
export function extractionPlan(
  catalogue: SiteCatalogue,
  sounds: readonly Pick<EarshotSound, 'id' | 'file' | 'maxDurationS'>[]
): ExtractionStep[] {
  return sounds.map(sound => {
    if (isRecording(sound.id)) {
      throw new Error(`${sound.id} comes from a recording, not from code: it stays out`);
    }
    const listed = catalogue.sounds.find(item => item.id === sound.id);
    if (listed === undefined) {
      throw new Error(`earshot ${catalogue.earshot} has no sound ${sound.id}`);
    }
    const cut = sound.maxDurationS !== undefined && sound.maxDurationS < listed.sprite.length_s;
    return {
      id: sound.id,
      sprite: listed.sprite.file,
      file: sound.file,
      startS: round(listed.sprite.offset_s),
      durationS: round(
        cut && sound.maxDurationS !== undefined ? sound.maxDurationS : listed.sprite.length_s
      ),
      fadeS: cut ? CUT_FADE_S : 0,
    };
  });
}

/** The ffmpeg arguments that cut one clip from its sprite into an MP3 with no metadata. */
export function ffmpegArguments(
  step: ExtractionStep,
  spritePath: string,
  target: string
): string[] {
  const trim = `atrim=start=${step.startS}:duration=${step.durationS},asetpts=PTS-STARTPTS`;
  const fade =
    step.fadeS > 0 ? `,afade=t=out:st=${round(step.durationS - step.fadeS)}:d=${step.fadeS}` : '';
  return [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-i',
    spritePath,
    '-af',
    `${trim}${fade}`,
    '-map_metadata',
    '-1',
    '-c:a',
    'libmp3lame',
    '-b:a',
    BIT_RATE,
    target,
  ];
}
