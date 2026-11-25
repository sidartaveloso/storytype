import { describe, expect, it } from 'vitest';
import { BRANDS, brandLogo, brandProperties } from './brands';

/** The relative luminance of a #rrggbb colour (WCAG 2). */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
};

describe('invented brands', () => {
  it('have unique ids and names', () => {
    expect(new Set(BRANDS.map(b => b.id)).size).toBe(BRANDS.length);
    expect(new Set(BRANDS.map(b => b.name)).size).toBe(BRANDS.length);
  });

  it.each(
    BRANDS.map(b => [b.name, b] as const)
  )('%s keeps text readable: white on its primary, its text on its panel (AA)', (_, brand) => {
    expect(contrast('#ffffff', brand.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(brand.onPanel, brand.panel)).toBeGreaterThanOrEqual(4.5);
    // The error box: its text on its pale red background.
    expect(contrast(brand.alertOnLight, '#fef0f0')).toBeGreaterThanOrEqual(4.5);
  });

  it('dress the components through their custom properties and the Quasar brand', () => {
    const lumora = BRANDS.find(b => b.id === 'lumora');
    expect(lumora && brandProperties(lumora)).toMatchObject({
      '--q-primary': '#b45309',
      '--storytype-counter-panel-bg': '#1c1917',
    });
  });

  it('get a monogram logo with their initial', () => {
    const bramble = BRANDS.find(b => b.id === 'bramble');
    const logo = decodeURIComponent((bramble && brandLogo(bramble)) ?? '');
    expect(logo).toMatch(/^data:image\/svg\+xml,<svg/);
    expect(logo).toContain('>B</text>');
  });
});
