import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { mapPanelMock, mapPanelStationModels, mapPanelUnmarkedMock } from './MapPanel.mock';
import MapPanel from './MapPanel.vue';

describe('MapPanel', () => {
  it('names the panel by its heading and counts the stories in the line', () => {
    const wrapper = mount(MapPanel, { props: mapPanelMock });
    const heading = wrapper.find('h2');
    expect(heading.text()).toBe('Where the 10 stories are');
    expect(wrapper.attributes('aria-labelledby')).toBe(heading.attributes('id'));
  });

  it('holds the map, the key, the pills and the guide, in this order', () => {
    const wrapper = mount(MapPanel, { props: mapPanelMock });
    const order = [...wrapper.element.children].map(child => child.classList[0]);
    expect(order).toEqual([
      'storytype-map-panel__title',
      'storytype-station-map',
      'storytype-station-legend',
      'storytype-filter-bar',
      'storytype-line-guide',
    ]);
  });

  it('notes the marked stories at each station and shows the marked sample', () => {
    const wrapper = mount(MapPanel, { props: mapPanelMock });
    const notes = wrapper.findAll('.storytype-station-map__note').map(note => note.text());
    expect(notes).toEqual([
      '1 with a simulated outside service',
      '2 with a simulated outside service',
    ]);
    expect(wrapper.findAll('.storytype-station-legend .storytype-story-chip')).toHaveLength(2);
    const unmarked = mount(MapPanel, { props: mapPanelUnmarkedMock });
    expect(unmarked.findAll('.storytype-station-map__note')).toHaveLength(0);
    expect(unmarked.findAll('.storytype-station-legend .storytype-story-chip')).toHaveLength(1);
  });

  it('toggles the station filter from the map and says it filtered', async () => {
    const wrapper = mount(MapPanel, { props: mapPanelMock });
    await wrapper.findAll('g.storytype-station-map__station')[3]?.trigger('click');
    expect(wrapper.emitted('update:filter')).toEqual([[{ kind: 'station', value: 3 }]]);
    expect(wrapper.emitted('filtered')).toEqual([[{ kind: 'station', value: 3 }]]);
    expect(
      wrapper.find('g.storytype-station-map__station--selected').attributes('data-station')
    ).toBe('3');
    await wrapper.findAll('g.storytype-station-map__station')[3]?.trigger('click');
    expect(wrapper.emitted('update:filter')?.[1]).toEqual([null]);
    expect(wrapper.emitted('filtered')).toHaveLength(1);
  });

  it('follows the filter it is given, on the map and on the pills', () => {
    const wrapper = mount(MapPanel, { props: { ...mapPanelMock, ...mapPanelStationModels } });
    expect(wrapper.findAll('g')[3]?.classes()).toContain(
      'storytype-station-map__station--selected'
    );
    expect(wrapper.findAll('.storytype-filter-bar__pill')[3]?.attributes('aria-pressed')).toBe(
      'true'
    );
    expect(wrapper.find('.storytype-filter-bar__show-all').exists()).toBe(true);
  });

  it('filters by a badge from the pills', async () => {
    const wrapper = mount(MapPanel, { props: mapPanelMock });
    await wrapper.findAll('.storytype-filter-bar__pill')[7]?.trigger('click');
    expect(wrapper.emitted('filtered')).toEqual([[{ kind: 'badge', value: 'simulated' }]]);
    await wrapper.find('.storytype-filter-bar__show-all').trigger('click');
    expect(wrapper.emitted('update:filter')?.[1]).toEqual([null]);
  });

  it('takes the labels of another language', () => {
    const wrapper = mount(MapPanel, { props: { ...mapPanelMock, labels: USE_CASE_LABELS_PT_BR } });
    expect(wrapper.find('h2').text()).toBe('Onde as 10 histórias estão');
    expect(wrapper.find('.storytype-station-map__note').text()).toBe(
      '1 com serviço de fora simulado'
    );
  });
});
