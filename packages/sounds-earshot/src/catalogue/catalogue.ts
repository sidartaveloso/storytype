import type { SoundCredit, SoundPack } from '@storytype/sounds';
import { EARSHOT_DATA } from '../data/earshot';
import type { EarshotPackOptions, EarshotSound } from './catalogue.types';

/*
 * The earshot catalogue: every sound earshot's site publishes, and the
 * members of earshot's bank it does not (kept from earshot 0.4.0), all at
 * one level. Sounds created by Leon Lin in earshot (MIT); those made from
 * recordings also credit who recorded them (public domain, CC0 1.0). An id is
 * earshot's own (`swipe/paper`); when a later earshot renders an id
 * differently, that take comes in as `swipe/paper@<version>`, and the one
 * maps use stays.
 */

/** The credit of every earshot sound: sounds created by Leon Lin in earshot (MIT). */
export const EARSHOT_CREDIT: SoundCredit = {
  author: 'Leon Lin',
  work: 'earshot',
  license: 'MIT',
  url: 'https://github.com/Leonxlnx/earshot',
  site: 'https://leonxlnx.github.io/earshot-site/',
  text: 'Sounds by Leon Lin, from earshot (MIT)',
};

/**
 * Every sound of the catalogue, in earshot's order. Each one credits Leon
 * Lin, in earshot (MIT), first, and, when it is made from recordings, who
 * recorded them. `creditsFor(ids, EARSHOT_SOUNDS)`, from `@storytype/sounds`,
 * gives the credits of the sounds an app uses, one per work.
 */
export const EARSHOT_SOUNDS: readonly EarshotSound[] = EARSHOT_DATA.sounds.map(
  ([key, group, says, lengthS, flags, file, sha256, recordings, version, gainDb]) => {
    const earshotId = key.replace(/@.*$/, '');
    return {
      id: key,
      earshotId,
      version,
      group,
      family: earshotId.slice(0, earshotId.indexOf('/')),
      says,
      lengthS,
      loop: (flags & 1) !== 0,
      learned: (flags & 2) !== 0,
      file,
      sha256,
      gainDb,
      credits: [EARSHOT_CREDIT, ...recordings.flatMap(i => EARSHOT_DATA.recordings[i] ?? [])],
    };
  }
);

/** earshot's groups, in its order: Interface, Film and motion, Everyday things… */
export const EARSHOT_GROUPS: readonly string[] = EARSHOT_DATA.groups;

/** The loudness every sound was brought to, in LUFS (integrated, EBU R128). */
export const EARSHOT_LOUDNESS_LUFS: number = EARSHOT_DATA.targetLufs;

/**
 * The catalogue as a pack, by key. `url` turns a file (`swipe-paper.mp3`)
 * into the URL your app serves it from: copy the files you use from
 * `@storytype/sounds-earshot/files` to your public folder
 * (`file => '/sounds/' + file`), or let your bundler hand you each URL.
 * `ids` keeps the pack to the sounds your map plays.
 */
export function earshotPack(
  url: (file: string) => string,
  options: EarshotPackOptions = {}
): SoundPack {
  const only = options.ids === undefined ? undefined : new Set(options.ids);
  return Object.fromEntries(
    EARSHOT_SOUNDS.filter(sound => only === undefined || only.has(sound.id)).map(sound => [
      sound.id,
      url(sound.file),
    ])
  );
}
