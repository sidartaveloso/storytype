import { describe, expect, it } from 'vitest';
import { createTabIds, drawTabMark, tabMark } from './tab-id';

describe('tab ids', () => {
  it('draws a mark of four letters or digits', () => {
    expect(drawTabMark()).toMatch(/^[0-9a-z]{4}$/);
    expect(drawTabMark(() => 0)).toBe('0000');
    expect(drawTabMark(() => 0.999999999)).toBe('zzzz');
  });

  it('the mark of the tab does not change while the tab lives', () => {
    expect(tabMark()).toBe(tabMark());
  });

  it('counts within one maker and carries the mark of the tab', () => {
    const nextTagId = createTabIds('tag', 'k3f9');
    expect([nextTagId(), nextTagId()]).toEqual(['tag-k3f9-1', 'tag-k3f9-2']);
  });

  it('two tabs do not make the same id', () => {
    expect(createTabIds('tag', 'aaaa')()).not.toBe(createTabIds('tag', 'bbbb')());
  });
});
