import { Printer } from '@lucide/vue';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { generateMockData, iconWithLabelMock } from './Icon.mock';
import Icon from './Icon.vue';

describe('Icon', () => {
  it('draws the icon component, decorative without a label', () => {
    const svg = mount(Icon, { props: { ...generateMockData().props, size: 20 } }).get('svg');
    expect(svg.classes()).toContain('storytype-icon');
    expect(svg.attributes('width')).toBe('20');
    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(svg.attributes('role')).toBeUndefined();
  });

  it('defaults to 18 px with a 1.75 stroke', () => {
    const svg = mount(Icon, { props: { icon: Printer } }).get('svg');
    expect(svg.attributes('width')).toBe('18');
    expect(svg.attributes('height')).toBe('18');
    expect(svg.attributes('stroke-width')).toBe('1.75');
  });

  it('names the icon for assistive technology when given a label', () => {
    const svg = mount(Icon, { props: iconWithLabelMock }).get('svg');
    expect(svg.attributes('role')).toBe('img');
    expect(svg.attributes('aria-label')).toBe('Print');
    expect(svg.attributes('aria-hidden')).toBeUndefined();
  });

  it('passes the stroke width to the icon', () => {
    const svg = mount(Icon, { props: { icon: Printer, strokeWidth: 2.5 } }).get('svg');
    expect(svg.attributes('stroke-width')).toBe('2.5');
  });
});
