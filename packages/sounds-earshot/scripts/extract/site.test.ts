import { describe, expect, it } from 'vitest';
import { parseSiteCatalogue, soundPath } from './site';

const FIELDS = [
  'id',
  'group',
  'says',
  'more words',
  'length s',
  'peaks',
  'flags: 1 loop, 2 learned',
];
const catalogue = (sounds: unknown[][], extra: object = {}) => ({
  earshot: '1.0.0',
  count: sounds.length,
  pending: [],
  failed: [],
  fields: FIELDS,
  groups: [{ title: 'Interface' }, { title: 'Weather and places' }],
  sounds,
  ...extra,
});

describe("earshot's site catalogue", () => {
  it('reads each sound by the names of the columns', () => {
    const read = parseSiteCatalogue(
      catalogue([
        ['next/page', 0, 'a page flicked', 'paper', 0.541, '22', 2],
        ['rain/tin_roof', 1, 'rain on a tin roof', 'rain', 6.02, '33', 3],
      ])
    );
    expect(read).toEqual({
      version: '1.0.0',
      groups: ['Interface', 'Weather and places'],
      sounds: [
        { id: 'next/page', group: 0, says: 'a page flicked', lengthS: 0.541, flags: 2 },
        { id: 'rain/tin_roof', group: 1, says: 'rain on a tin roof', lengthS: 6.02, flags: 3 },
      ],
    });
  });

  it('refuses a catalogue still being rendered, or with failures', () => {
    expect(() => parseSiteCatalogue(catalogue([], { pending: ['x/y'] }))).toThrow(/pending/);
    expect(() => parseSiteCatalogue(catalogue([], { failed: ['x/y'] }))).toThrow(/failed/);
  });

  it('refuses a catalogue without a column it needs', () => {
    expect(() => parseSiteCatalogue({ ...catalogue([]), fields: ['id', 'group'] })).toThrow(
      /no "says" column/
    );
  });

  it('refuses two sounds that would share a file', () => {
    expect(() =>
      parseSiteCatalogue(
        catalogue([
          ['a/b_c', 0, '', '', 1, '', 0],
          ['a/b_c', 0, '', '', 1, '', 0],
        ])
      )
    ).toThrow(/share the file/);
  });

  it('knows where the site serves a sound', () => {
    expect(soundPath('swipe/paper')).toBe('sounds/swipe/paper.mp3');
  });
});
