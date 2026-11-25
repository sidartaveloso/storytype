import type { SoundCredit } from '@storytype/sounds';
import { describe, expect, it } from 'vitest';
import type { CatalogueSound } from './merge';
import { catalogueModule, recordingsMarkdown, recordingsTable } from './write';

const RECORDING: SoundCredit = {
  author: 'A. Recordist',
  work: 'Page "turned"',
  license: 'CC0 1.0',
  url: 'https://example.com/1',
  text: '"Page turned" by A. Recordist (CC0 1.0)',
};
const sound = (key: string, credits: SoundCredit[]): CatalogueSound => ({
  key,
  id: key,
  group: 'Interface',
  says: `the sound ${key}`,
  lengthS: 0.5,
  flags: credits.length > 0 ? 2 : 0,
  version: '1.0.0',
  sourceSha256: 'src',
  credits,
  file: `${key.replace('/', '-')}.mp3`,
  sha256: 'ab',
  gainDb: -3.8,
});
const SOUNDS = [
  sound('next/page', [RECORDING]),
  sound('toggle/on', []),
  sound('back/leaf', [RECORDING]),
];

describe('what the extraction writes', () => {
  it('lists each recording once, in the order it first appears', () => {
    expect(recordingsTable(SOUNDS)).toEqual([RECORDING]);
  });

  it('writes the data module: one line per recording and per sound, quotes escaped', () => {
    const module = catalogueModule({ targetLufs: -21, groups: ['Interface'], sounds: SOUNDS });
    expect(module).toContain('export const EARSHOT_DATA: EarshotData = {');
    expect(module).toContain('  targetLufs: -21,');
    expect(module).toContain('work: "Page \\"turned\\""');
    expect(module).toContain(
      '["next/page", "Interface", "the sound next/page", 0.5, 2, "next-page.mp3", "ab", [0], "1.0.0", -3.8, "src"],'
    );
    expect(module).toContain(
      '["toggle/on", "Interface", "the sound toggle/on", 0.5, 0, "toggle-on.mp3", "ab", [], "1.0.0", -3.8, "src"],'
    );
  });

  it('lists each recording with the sounds made from it', () => {
    expect(recordingsMarkdown(SOUNDS)).toContain(
      '- "Page turned" by A. Recordist (CC0 1.0), <https://example.com/1>: `next/page`, `back/leaf`'
    );
  });
});
