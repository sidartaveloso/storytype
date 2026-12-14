import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  stationLegendDotsOnlyMock,
  stationLegendMock,
  stationLegendPtBrMock,
} from './StationLegend.mock';
import StationLegend from './StationLegend.vue';

describe('StationLegend', () => {
  it('shows the three dots and the two sample chips', () => {
    const wrapper = mount(StationLegend, { props: stationLegendMock });
    expect(wrapper.findAll('.storytype-station-legend__dot')).toHaveLength(3);
    const text = wrapper.text();
    expect(text).toContain('a story is stopped here');
    expect(text).toContain('already passed');
    expect(text).toContain('nobody arrived');
    const chips = wrapper.findAll('.storytype-story-chip');
    expect(chips.map(chip => chip.text())).toEqual(['07›', '07~']);
    expect(text).toContain('with part already at the next station');
    expect(text).toContain('with a simulated outside service');
  });

  it('keeps the sample chips away from the keyboard and screen readers', () => {
    const chip = mount(StationLegend, { props: stationLegendMock }).find('.storytype-story-chip');
    expect(chip.attributes('aria-hidden')).toBe('true');
    expect(chip.attributes('tabindex')).toBe('-1');
  });

  it('leaves the chips out when asked', () => {
    const wrapper = mount(StationLegend, { props: stationLegendDotsOnlyMock });
    expect(wrapper.findAll('.storytype-story-chip')).toHaveLength(0);
  });

  it('takes the labels of another language', () => {
    expect(mount(StationLegend, { props: stationLegendPtBrMock }).text()).toContain(
      'há história parada'
    );
  });
});
