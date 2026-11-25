import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { creditsFor } from '@storytype/sounds';
import { describe, expect, it } from 'vitest';
import {
  EARSHOT_CREDIT,
  EARSHOT_GROUPS,
  EARSHOT_LOUDNESS_LUFS,
  EARSHOT_SOUNDS,
  earshotPack,
} from './catalogue';

const FILES = join(import.meta.dirname, '../../files');
const mp3s = readdirSync(FILES).filter(f => f.endsWith('.mp3'));
const byId = new Map(EARSHOT_SOUNDS.map(sound => [sound.id, sound]));

/** The earshot sounds maps already use: earshot 1.0.0 takes, and three bank members kept from 0.4.0. */
const IN_USE = [
  'swipe/cloth',
  'swipe/glide',
  'swipe/paper',
  'pro_hover_tick/detent',
  'hover_tick/detent',
  'toggle/micro',
  'pro_click/tink',
  'ui_pop/soft',
  'toggle/off',
  'toggle/on',
  'toggle/latch',
  'drip/tiny',
  'toggle/rocker',
  'pro_tap/knock',
  'pro_zip/down_warm',
  'pro_zip/down',
  'hover_tick/ping',
  'ui_pop/boop',
  'pro_click/soft',
  'mallet/flourish',
  'drip/bloop',
  'knock/wood',
  'pro_pop_in/round',
  'pro_pop_in/deep',
  'mallet/up4',
  'pro_pop/chirp',
  'pro_tap/glass',
  'pro_logo_sting/taps_tone',
  'notify/mid_wood',
  'pro_pop/thup',
  'notify/mid_tine',
  'mallet/marimba',
  'mallet/celesta',
  'pro_tap/finger',
  'pro_tap/soft',
  'mallet/pluck',
];
const KEPT_FROM_0_4_0 = ['notify/m0', 'notify/m3', 'pro_notify/ding_1822'];

describe('the earshot catalogue', () => {
  it('has every sound of earshot 1.0.0 and the three bank members its site leaves out', () => {
    expect(EARSHOT_SOUNDS.filter(s => s.version === '1.0.0')).toHaveLength(922);
    expect(EARSHOT_SOUNDS.filter(s => s.version === '0.4.0').map(s => s.id)).toEqual(
      KEPT_FROM_0_4_0
    );
    expect(EARSHOT_GROUPS).toHaveLength(11);
    expect(EARSHOT_GROUPS[0]).toBe('Interface');
  });

  it('one take per id: no version twice', () => {
    const ids = EARSHOT_SOUNDS.map(s => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every(id => !id.includes('@'))).toBe(true);
  });

  it('the sounds maps use are here, under their ids: 1.0.0 takes, and the three from 0.4.0', () => {
    for (const id of IN_USE) expect(byId.get(id)?.version, id).toBe('1.0.0');
    for (const id of KEPT_FROM_0_4_0) expect(byId.get(id)?.version, id).toBe('0.4.0');
  });

  it('every sound is a file of the package, every file a sound, its SHA-256 as recorded', () => {
    expect(EARSHOT_SOUNDS.map(s => s.file).sort()).toEqual([...mp3s].sort());
    for (const sound of EARSHOT_SOUNDS) {
      const hash = createHash('sha256')
        .update(readFileSync(join(FILES, sound.file)))
        .digest('hex');
      expect(hash, sound.id).toBe(sound.sha256);
    }
  });

  it('all at one level: brought to -21 LUFS, never louder than earshot made them by much', () => {
    expect(EARSHOT_LOUDNESS_LUFS).toBe(-21);
    expect(EARSHOT_SOUNDS.every(s => Number.isFinite(s.gainDb) && s.gainDb <= 24)).toBe(true);
  });

  it('keeps its weight known: under 30 MB of audio', () => {
    const bytes = mp3s.reduce((sum, f) => sum + statSync(join(FILES, f)).size, 0);
    expect(bytes).toBeLessThan(30 * 1024 * 1024);
  });

  it('becomes a pack under the URLs the app chooses, the whole of it or the sounds a map plays', () => {
    const pack = earshotPack(file => `/sounds/${file}`);
    expect(pack['swipe/paper']).toBe('/sounds/swipe-paper.mp3');
    expect(Object.keys(pack)).toHaveLength(EARSHOT_SOUNDS.length);
    expect(earshotPack(file => file, { ids: ['toggle/on', 'notify/m0'] })).toEqual({
      'toggle/on': 'toggle-on.mp3',
      'notify/m0': 'notify-m0.mp3',
    });
  });

  it('every sound credits Leon Lin first, in earshot (MIT)', () => {
    expect(EARSHOT_SOUNDS.every(s => s.credits[0] === EARSHOT_CREDIT)).toBe(true);
    expect(EARSHOT_CREDIT).toMatchObject({ author: 'Leon Lin', work: 'earshot', license: 'MIT' });
  });

  it('a sound made from recordings credits who recorded them, all in the public domain', () => {
    const learned = EARSHOT_SOUNDS.filter(s => s.learned);
    expect(learned).toHaveLength(455);
    expect(learned.every(s => s.credits.length >= 2)).toBe(true);
    const recordings = EARSHOT_SOUNDS.flatMap(s => s.credits.slice(1));
    expect(recordings.every(credit => credit.license === 'CC0 1.0')).toBe(true);
  });

  it('credits, one per work, only the sounds an app uses', () => {
    const credits = creditsFor(['step/pebbles', 'swipe/paper', 'synth/tick'], EARSHOT_SOUNDS);
    expect(credits[0]).toBe(EARSHOT_CREDIT);
    expect(credits.length).toBeGreaterThan(1);
    expect(new Set(credits.map(c => c.url)).size).toBe(credits.length);
    expect(creditsFor(['toggle/on'], EARSHOT_SOUNDS)).toEqual([EARSHOT_CREDIT]);
  });

  it('the licence and the list of the recordings ship with the files', () => {
    const shipped = readdirSync(FILES);
    expect(shipped).toContain('LICENSE-EARSHOT.md');
    expect(shipped).toContain('CREDITS-RECORDINGS.md');
  });
});
