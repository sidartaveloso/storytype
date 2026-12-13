import { describe, expect, it } from 'vitest';
import { brandStyle, groupCode, isIconImage, phoneTime, splitCodes } from './simulated-product';

describe('splitCodes', () => {
  it('finds the code in an SMS', () => {
    expect(splitCodes('Your code is 482913. Do not share it.')).toEqual([
      { text: 'Your code is ', code: false },
      { text: '482913', code: true },
      { text: '. Do not share it.', code: false },
    ]);
  });

  it('leaves amounts, dates and long numbers alone', () => {
    expect(splitCodes('R$ 1.250,00 on 12/12/2026, order 1234567890').every(p => !p.code)).toBe(
      true
    );
  });

  it('a text without a code is one plain part', () => {
    expect(splitCodes('See you tomorrow')).toEqual([{ text: 'See you tomorrow', code: false }]);
  });
});

describe('groupCode', () => {
  it('reads six digits as two groups of three, eight as two of four', () => {
    expect(groupCode('482913')).toBe('482 913');
    expect(groupCode('94287082')).toBe('9428 7082');
    expect(groupCode('1234')).toBe('1234');
  });
});

describe('brandStyle', () => {
  it('neutral without a brand, the brand colour with one', () => {
    expect(brandStyle(undefined, { color: '#333' })['--storytype-sim-accent']).toBe('#333');
    expect(brandStyle({ color: '#e5323b', onColor: '#000' }, { color: '#333' })).toEqual({
      '--storytype-sim-accent': '#e5323b',
      '--storytype-sim-on-accent': '#000',
    });
  });
});

describe('isIconImage', () => {
  it('a URL is a picture; an emoji or letters are text', () => {
    expect(isIconImage('https://example.com/icon.png')).toBe(true);
    expect(isIconImage('data:image/png;base64,AAA')).toBe(true);
    expect(isIconImage('🔐')).toBe(false);
    expect(isIconImage('JL')).toBe(false);
  });
});

describe('phoneTime', () => {
  it('writes hours and minutes in the language asked', () => {
    const noon = Date.UTC(2026, 11, 13, 12, 5);
    expect(phoneTime(noon, 'pt-BR', 'UTC')).toBe('12:05');
    expect(phoneTime(noon, 'en-US', 'UTC')).toMatch(/^12:05\s?PM$/);
  });
});
