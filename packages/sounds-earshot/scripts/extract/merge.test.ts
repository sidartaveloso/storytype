import { describe, expect, it } from 'vitest';
import { type CatalogueSound, fileOfKey, type IncomingSound, mergeCatalogue } from './merge';

const offered = (id: string, sourceSha256: string, version = '1.0.0'): IncomingSound => ({
  id,
  group: 'Interface',
  says: `the sound ${id}`,
  lengthS: 0.3,
  flags: 0,
  version,
  sourceSha256,
  credits: [],
});
const kept = (key: string, sourceSha256: string, version = '1.0.0'): CatalogueSound => ({
  ...offered(key.replace(/@.*$/, ''), sourceSha256, version),
  key,
  file: fileOfKey(key),
  sha256: `shipped-${sourceSha256}`,
  gainDb: -3,
});

describe('one earshot catalogue that grows', () => {
  it('a key is earshot’s id; its file, the id with a dash', () => {
    expect(fileOfKey('swipe/paper')).toBe('swipe-paper.mp3');
    expect(fileOfKey('swipe/paper@1.1.0')).toBe('swipe-paper@1.1.0.mp3');
  });

  it('a new id comes in under its own id', () => {
    const plan = mergeCatalogue([], [offered('swipe/paper', 'a')]);
    expect(plan.added.map(s => [s.key, s.file])).toEqual([['swipe/paper', 'swipe-paper.mp3']]);
    expect(plan.kept).toEqual([]);
  });

  it('the same take stays as it is, its words brought up to date', () => {
    const plan = mergeCatalogue(
      [kept('swipe/paper', 'a')],
      [{ ...offered('swipe/paper', 'a', '1.1.0'), says: 'new words' }]
    );
    expect(plan.added).toEqual([]);
    expect(plan.kept[0]).toMatchObject({ key: 'swipe/paper', says: 'new words', gainDb: -3 });
  });

  it('a different take of an id already here comes in beside it, with its version', () => {
    const plan = mergeCatalogue([kept('swipe/paper', 'a')], [offered('swipe/paper', 'b', '1.1.0')]);
    expect(plan.added.map(s => s.key)).toEqual(['swipe/paper@1.1.0']);
    expect(plan.kept.map(s => s.key)).toEqual(['swipe/paper']);
    expect(plan.changed).toEqual(['swipe/paper']);
  });

  it('a later run finds that take already here', () => {
    const plan = mergeCatalogue(
      [kept('swipe/paper', 'a'), kept('swipe/paper@1.1.0', 'b', '1.1.0')],
      [offered('swipe/paper', 'b', '1.1.0')]
    );
    expect(plan.added).toEqual([]);
    expect(plan.changed).toEqual([]);
  });

  it('nothing already here leaves, offered or not', () => {
    const plan = mergeCatalogue([kept('notify/m0', 'x', '0.4.0')], [offered('swipe/paper', 'a')]);
    expect(plan.kept.map(s => s.key)).toEqual(['notify/m0']);
  });
});
