import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { stationRailLitMock, stationRailMarkedMock, stationRailMock } from './StationRail.mock';
import StationRail from './StationRail.vue';

describe('StationRail', () => {
  it('lays out one stop per station, with the state of each', () => {
    const wrapper = mount(StationRail, { props: stationRailMock });
    const rail = wrapper.get('ol');
    expect(rail.attributes('aria-label')).toBe('Production line of The orders');
    expect(rail.attributes('style')).toContain('repeat(7, minmax(0, 1fr))');
    const states = wrapper.findAll('li').map(
      stop =>
        stop
          .classes()
          .find(name => name.includes('--'))
          ?.split('--')[1]
    );
    expect(states).toEqual([
      'passed',
      'passed',
      'occupied',
      'partial',
      'occupied',
      'ahead',
      'ahead',
    ]);
  });

  it('says each stop in words, on hover and to screen readers', () => {
    const wrapper = mount(StationRail, { props: stationRailMock });
    const said = wrapper
      .findAll('.storytype-uc-sr-only')
      .filter(item => item.element.parentElement?.tagName === 'LI');
    expect(said.map(item => item.text())).toEqual([
      'Specified: all have passed',
      'In the code contract: all have passed',
      'Proven in memory: 1 story stopped',
      'On the server: 2 of 3 have passed',
      'In use: 2 stories stopped',
      'In the manual: none has arrived',
      'Announced: none has arrived',
    ]);
    expect(wrapper.find('.storytype-station-marker').attributes('title')).toBe(
      'Specified: all have passed'
    );
  });

  it('marks the chips with the badge and lights the chips asked', () => {
    const marked = mount(StationRail, { props: stationRailMarkedMock });
    expect(marked.findAll('.storytype-story-chip--marked')).toHaveLength(2);
    const lit = mount(StationRail, { props: stationRailLitMock });
    expect(lit.findAll('.storytype-story-chip--lit')).toHaveLength(2);
    expect(lit.findAll('.storytype-story-chip--dimmed')).toHaveLength(1);
  });

  it('emits the chip events with the story and the element', async () => {
    const wrapper = mount(StationRail, { props: stationRailMock });
    const chip = wrapper.get('a[href="#HU-AD-03"]');
    await chip.trigger('mouseenter');
    await chip.trigger('focus');
    await chip.trigger('mouseleave');
    await chip.trigger('blur');
    await chip.trigger('click');
    const enter = wrapper.emitted('chipEnter')?.[0] as [{ id: string }, HTMLElement];
    expect(enter[0].id).toBe('HU-AD-03');
    expect(enter[1]).toBe(chip.element);
    expect(wrapper.emitted('chipFocus')?.[0]?.[1]).toBe(chip.element);
    expect(wrapper.emitted('chipLeave')).toHaveLength(1);
    expect(wrapper.emitted('chipBlur')).toHaveLength(1);
    expect(wrapper.emitted('chipClick')?.[0]?.[1]).toBeInstanceOf(MouseEvent);
  });

  it('exposes the centre of each station point', () => {
    const wrapper = mount(StationRail, { props: stationRailMock });
    const centers = (wrapper.vm as unknown as { markerCenters: () => number[] }).markerCenters();
    expect(centers).toHaveLength(7);
  });
});
