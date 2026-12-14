import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  TEXT_GUTTER_SECTIONS_MOCK,
  textGutterLinesMock,
  textGutterMock,
  textGutterNoSectionsMock,
  textGutterPortugueseMock,
} from './TextGutter.mock';
import type { TextGutterProps } from './TextGutter.types';
import TextGutter from './TextGutter.vue';

const mountGutter = (props: TextGutterProps = textGutterMock) => mount(TextGutter, { props });

type Gutter = ReturnType<typeof mountGutter>;

const numbers = (w: Gutter) => w.findAll('.storytype-text-gutter__number').map(n => n.text());
const chips = (w: Gutter) => w.findAll('button');

describe('TextGutter', () => {
  it('numbers the paragraphs, and the chip of a section takes the place of its number', () => {
    const w = mountGutter();
    // 9 written paragraphs; 2, 5 and 8 are where the sections start.
    expect(numbers(w)).toEqual(['1', '3', '4', '6', '7', '9']);
    expect(chips(w).map(c => c.text())).toEqual(['§1', '§2', '§3']);
  });

  it('puts each mark at the height the text gave for it', () => {
    const w = mountGutter();
    expect(w.get('.storytype-text-gutter__number').attributes('style')).toContain('top: 13.5px');
    // Section 1 is on the third line: 2 × 27 + 13.5.
    expect(chips(w)[0]?.attributes('style')).toContain('top: 67.5px');
  });

  it('a mark the text has not measured is not drawn', () => {
    const w = mountGutter({ ...textGutterMock, tops: {} });
    expect(numbers(w)).toEqual([]);
    expect(chips(w)).toHaveLength(0);
  });

  it('the chip is a named button that says where it goes', async () => {
    const w = mountGutter();
    const chip = chips(w)[1];
    expect(chip?.attributes('aria-label')).toBe('Go to Section 2 — The north lantern');
    expect(chip?.attributes('title')).toBe('Section 2 — The north lantern');
    await chip?.trigger('click');
    expect(w.emitted('go')).toEqual([[TEXT_GUTTER_SECTIONS_MOCK[1]]]);
  });

  it('with sections it is a named navigation; without, it is decoration', () => {
    const withSections = mountGutter();
    expect(withSections.element.tagName).toBe('NAV');
    expect(withSections.attributes('aria-label')).toBe('Sections');
    const bare = mountGutter(textGutterNoSectionsMock);
    expect(bare.element.tagName).toBe('DIV');
    expect(bare.attributes('aria-hidden')).toBe('true');
    expect(numbers(bare)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  });

  it('by line, numbers every line and hides the number under a chip', () => {
    const w = mountGutter(textGutterLinesMock);
    expect(numbers(w)).toHaveLength(12);
    const hidden = w
      .findAll('.storytype-text-gutter__number--under-chip')
      .map(number => number.text());
    expect(hidden).toEqual(['3', '7', '11']);
    expect(chips(w)).toHaveLength(3);
    expect(w.find('.storytype-text-gutter__number--placed').exists()).toBe(false);
  });

  it('the chips leave the tab order when asked', () => {
    const w = mountGutter({ ...textGutterMock, focusable: false });
    expect(chips(w).every(chip => chip.attributes('tabindex') === '-1')).toBe(true);
    expect(chips(mountGutter())[0]?.attributes('tabindex')).toBeUndefined();
  });

  it('takes the texts in another language', () => {
    const w = mountGutter(textGutterPortugueseMock);
    expect(w.attributes('aria-label')).toBe('Seções');
    expect(chips(w)[0]?.attributes('aria-label')).toBe('Ir para Section 1 — Opening');
  });
});
