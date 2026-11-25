import type { SoundPack } from '../sound-layer/sound-layer.types';
import type { EarshotId, EarshotSound } from './earshot.types';

/*
 * Clips of the sounds of earshot 0.4.0 (MIT, © 2026 Leon Lin), shipped in
 * `files/earshot` with the licence (LICENSE-EARSHOT.md). earshot makes its
 * sounds in code, not from recordings. Imports here are type-only: the
 * extraction script reads this list with Node's own TypeScript support.
 */

/** The file of an earshot id: `swipe/paper` is `swipe-paper.mp3`. */
export const earshotFile = (id: EarshotId): string => `${id.replace('/', '-')}.mp3`;

const clip = (id: EarshotId): EarshotSound => ({ id, file: earshotFile(id) });

/** Every earshot clip in the package, by family. */
export const EARSHOT_SOUNDS: readonly EarshotSound[] = [
  clip('hover_tick/detent'),
  clip('hover_tick/ping'),
  clip('pro_hover_tick/detent'),
  clip('pro_click/soft'),
  clip('pro_click/tink'),
  clip('pro_tap/soft'),
  clip('pro_tap/glass'),
  clip('toggle/on'),
  clip('toggle/off'),
  clip('toggle/latch'),
  clip('toggle/rocker'),
  clip('toggle/micro'),
  clip('swipe/paper'),
  clip('swipe/glide'),
  clip('pro_zip/down'),
  clip('pro_zip/down_warm'),
  clip('ui_pop/soft'),
  clip('ui_pop/boop'),
  clip('pro_pop/chirp'),
  clip('pro_pop/thup'),
  clip('pro_pop_in/deep'),
  clip('mallet/celesta'),
  clip('mallet/pluck'),
  clip('mallet/up4'),
  clip('notify/mid_wood'),
  clip('notify/mid_tine'),
  clip('pro_notify/ding_1822'),
  clip('pro_logo_sting/taps_tone'),
];

/**
 * The earshot clips as a pack, by earshot id. `url` turns a file name into
 * the URL your app serves it from: copy `files/earshot` to your public folder
 * (`file => '/sounds/' + file`), or let your bundler hand you each URL.
 */
export function earshotPack(url: (file: string) => string): SoundPack {
  return Object.fromEntries(EARSHOT_SOUNDS.map(sound => [sound.id, url(sound.file)]));
}
