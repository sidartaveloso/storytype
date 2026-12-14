import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { stationMapMock, stationMapSelectedMock, stationMapShortMock } from './StationMap.mock';
import StationMap from './StationMap.vue';

describe('StationMap', () => {
  it('draws the road and one station per station of the line, with its count', () => {
    const wrapper = mount(StationMap, { props: stationMapMock });
    expect(wrapper.attributes('viewBox')).toBe('0 0 1180 400');
    expect(wrapper.findAll('path')).toHaveLength(2);
    const stations = wrapper.findAll('g.storytype-station-map__station');
    expect(stations).toHaveLength(7);
    expect(stations.map(station => station.find('.storytype-station-map__count').text())).toEqual([
      '2',
      '1',
      '1',
      '2',
      '2',
      '1',
      '1',
    ]);
    expect(stations[0]?.find('.storytype-station-map__name').text()).toBe('Specified');
    expect(stations[0]?.find('.storytype-station-map__order').text()).toBe('1');
  });

  it('marks the state of each station', () => {
    const wrapper = mount(StationMap, { props: stationMapShortMock });
    const classes = wrapper.findAll('g').map(station => station.classes().join(' '));
    expect(classes.every(name => name.includes('storytype-station-map__station--occupied'))).toBe(
      true
    );
    const passed = mount(StationMap, {
      props: {
        ...stationMapMock,
        stories: stationMapMock.stories.filter(story => story.station > 1),
      },
    });
    expect(passed.findAll('g')[0]?.classes()).toContain('storytype-station-map__station--passed');
    expect(passed.findAll('g')[6]?.classes()).toContain('storytype-station-map__station--occupied');
  });

  it('describes the map for screen readers and each station on hover', () => {
    const wrapper = mount(StationMap, { props: stationMapMock });
    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-labelledby')).toBe(
      wrapper.find('svg > title').attributes('id')
    );
    expect(wrapper.attributes('aria-describedby')).toBe(wrapper.find('desc').attributes('id'));
    expect(wrapper.find('svg > title').text()).toBe('Map of the production line');
    expect(wrapper.find('desc').text()).toContain('Station 1, Specified: 2 stories stopped.');
    expect(wrapper.find('g > title').text()).toBe(
      'The story is written down: who acts, what changes, what becomes impossible. Click to see only the use cases with a story here.'
    );
  });

  it('outlines the chosen station and writes its note', () => {
    const wrapper = mount(StationMap, { props: stationMapSelectedMock });
    const chosen = wrapper.findAll('g')[3];
    expect(chosen?.classes()).toContain('storytype-station-map__station--selected');
    expect(chosen?.attributes('aria-pressed')).toBe('true');
    expect(chosen?.find('.storytype-station-map__note').text()).toBe(
      '2 with a simulated outside service'
    );
    expect(wrapper.findAll('.storytype-station-map__note')).toHaveLength(1);
  });

  it('emits select on click, Enter and Space', async () => {
    const wrapper = mount(StationMap, { props: stationMapMock });
    const third = wrapper.findAll('g')[2];
    await third?.trigger('click');
    await third?.trigger('keydown', { key: 'Enter' });
    await third?.trigger('keydown', { key: ' ' });
    expect(wrapper.emitted('select')).toEqual([[2], [2], [2]]);
  });

  it('takes the labels of another language and another size', () => {
    const wrapper = mount(StationMap, {
      props: { ...stationMapMock, labels: USE_CASE_LABELS_PT_BR, width: 900, height: 300 },
    });
    expect(wrapper.find('svg > title').text()).toBe('Mapa da linha de produção');
    expect(wrapper.attributes('viewBox')).toBe('0 0 900 300');
  });
});
