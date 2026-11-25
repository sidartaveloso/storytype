import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { creditsFor, EARSHOT_CREDIT, EARSHOT_SOUNDS, earshotFile, earshotPack } from './earshot';

const FOLDER = join(import.meta.dirname, '../../files/earshot');

describe('the earshot catalogue', () => {
  it('every clip of the list is a file of the package, and every file is on the list', () => {
    const files = readdirSync(FOLDER)
      .filter(f => f.endsWith('.mp3'))
      .sort();
    expect(EARSHOT_SOUNDS.map(s => s.file).sort()).toEqual(files);
  });

  it('ships the licence next to the clips', () => {
    expect(readdirSync(FOLDER)).toContain('LICENSE-EARSHOT.md');
  });

  it('no clip comes from a recording (the fit/ family is left out)', () => {
    expect(EARSHOT_SOUNDS.some(s => s.id.startsWith('fit/'))).toBe(false);
  });

  it('ids are unique, and a file is its id with the slash turned into a dash', () => {
    expect(new Set(EARSHOT_SOUNDS.map(s => s.id)).size).toBe(EARSHOT_SOUNDS.length);
    expect(earshotFile('swipe/paper')).toBe('swipe-paper.mp3');
  });

  it('becomes a pack under the URLs the app chooses', () => {
    const pack = earshotPack(file => `/sounds/${file}`);
    expect(pack['swipe/paper']).toBe('/sounds/swipe-paper.mp3');
    expect(Object.keys(pack)).toHaveLength(EARSHOT_SOUNDS.length);
  });

  it('every clip credits its author: Leon Lin, in earshot (MIT)', () => {
    expect(EARSHOT_SOUNDS.every(s => s.credit === EARSHOT_CREDIT)).toBe(true);
    expect(EARSHOT_CREDIT).toMatchObject({
      author: 'Leon Lin',
      work: 'earshot',
      license: 'MIT',
      url: 'https://github.com/Leonxlnx/earshot',
    });
  });

  it('credits only the sounds that came from earshot, once', () => {
    expect(creditsFor(['swipe/paper', 'toggle/on', 'synth/page-turn'])).toEqual([EARSHOT_CREDIT]);
    expect(creditsFor(['synth/page-turn', 'my-app/brand'])).toEqual([]);
  });
});
