import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { stationMarkerMock, stationMarkerStatesMock } from './StationMarker.mock';
import StationMarker from './StationMarker.vue';

describe('StationMarker', () => {
  it('shows the number of the station and the hint', () => {
    const wrapper = mount(StationMarker, { props: stationMarkerMock });
    expect(wrapper.text()).toBe('3');
    expect(wrapper.attributes('title')).toBe('Proven in memory: 1 story stopped');
    expect(wrapper.attributes('aria-hidden')).toBe('true');
  });

  it('marks passed and partial stations', () => {
    const marks = stationMarkerStatesMock.map(props => mount(StationMarker, { props }).text());
    expect(marks).toEqual(['✓', '◐', '3', '4']);
  });
});
