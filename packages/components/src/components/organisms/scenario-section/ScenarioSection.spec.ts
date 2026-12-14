import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  scenarioSectionEmptyMock,
  scenarioSectionFilteredMock,
  scenarioSectionMock,
} from './ScenarioSection.mock';
import type { ScenarioSectionExposed } from './ScenarioSection.types';
import ScenarioSection from './ScenarioSection.vue';

describe('ScenarioSection', () => {
  it('shows the scenario, the names of the stations and a card per use case', () => {
    const wrapper = mount(ScenarioSection, { props: scenarioSectionMock });
    expect(wrapper.attributes('id')).toBe('lunch');
    expect(wrapper.get('h2').text()).toBe('Lunch at the counter');
    const stations = wrapper.get('.storytype-scenario-section__stations');
    expect(stations.attributes('aria-hidden')).toBe('true');
    expect(stations.attributes('style')).toContain('repeat(7, minmax(0, 1fr))');
    expect(stations.findAll('li')[0]?.text()).toBe('1 Specified');
    expect(wrapper.findAll('article').map(card => card.attributes('id'))).toEqual([
      'lunch-orders',
      'lunch-tab',
      'lunch-day',
    ]);
    expect(wrapper.findAll('.storytype-tag--soft').map(tag => tag.text())).toEqual([
      'Priority 1',
      'Priority 1',
      'Priority 2',
    ]);
    expect(wrapper.find('.storytype-scenario-section__nothing').exists()).toBe(false);
  });

  it('hides the use cases out of the filter, and says when none is left', () => {
    const filtered = mount(ScenarioSection, { props: scenarioSectionFilteredMock });
    const out = filtered
      .findAll('article.storytype-scenario-section__out')
      .map(card => card.attributes('id'));
    expect(out).toEqual(['lunch-orders', 'lunch-day']);
    const empty = mount(ScenarioSection, { props: scenarioSectionEmptyMock });
    expect(empty.findAll('article')).toHaveLength(3);
    expect(empty.classes()).toContain('storytype-scenario-section--empty');
    expect(empty.get('.storytype-scenario-section__nothing').text()).toBe(
      'No use case of this scenario fits the chosen filter.'
    );
  });

  it('opens the use cases asked and tells which one the reader toggles', async () => {
    const wrapper = mount(ScenarioSection, {
      props: { ...scenarioSectionMock, openUseCases: ['tab'] },
    });
    const details = wrapper.findAll('details');
    expect(details.map(item => item.attributes('open') !== undefined)).toEqual([
      false,
      true,
      false,
    ]);
    (details[0]?.element as HTMLDetailsElement).open = true;
    await details[0]?.trigger('toggle');
    expect(wrapper.emitted('toggle')?.[0]).toEqual(['orders', true]);
  });

  it('passes the events on with the use case', async () => {
    const wrapper = mount(ScenarioSection, { props: scenarioSectionMock });
    await wrapper.get('a[href="#HU-AD-04"]').trigger('mouseenter');
    await wrapper.get('#HU-AD-07').trigger('mouseleave');
    const enter = wrapper.emitted('chipEnter')?.[0];
    expect(enter?.[2]).toMatchObject({ id: 'tab' });
    expect(wrapper.emitted('storyLeave')?.[0]?.[1]).toMatchObject({ id: 'day' });
  });

  it('gives the card of a use case', () => {
    const wrapper = mount(ScenarioSection, { props: scenarioSectionMock });
    const exposed = wrapper.vm as unknown as ScenarioSectionExposed;
    expect(exposed.card('tab')?.element()?.id).toBe('lunch-tab');
    expect(exposed.card('tab')?.markerCenters()).toHaveLength(7);
    expect(exposed.card('stock')).toBeNull();
  });
});
