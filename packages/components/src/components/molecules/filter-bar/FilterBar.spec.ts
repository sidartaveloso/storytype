import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  filterBarBadgeModels,
  filterBarMock,
  filterBarStationModels,
  filterBarVisibleMock,
} from './FilterBar.mock';
import FilterBar from './FilterBar.vue';

const pills = (wrapper: ReturnType<typeof mount>) => wrapper.findAll('.storytype-filter-bar__pill');

describe('FilterBar', () => {
  it('has one pill per station and per badge, with the count', () => {
    const wrapper = mount(FilterBar, { props: filterBarMock });
    expect(wrapper.find('legend').text()).toBe('Show only the use cases with a story at');
    const texts = pills(wrapper).map(pill => pill.text());
    expect(texts).toHaveLength(8);
    expect(texts[0]).toBe('1. Specified (2)');
    expect(texts[3]).toBe('4. On the server (2)');
    expect(texts[7]).toBe('Simulated outside service (3)');
    expect(pills(wrapper).every(pill => pill.attributes('aria-pressed') === 'false')).toBe(true);
  });

  it('is discreet by default', () => {
    expect(mount(FilterBar, { props: filterBarMock }).find('fieldset').classes()).toContain(
      'storytype-filter-bar__choice--discreet'
    );
    expect(
      mount(FilterBar, { props: filterBarVisibleMock }).find('fieldset').classes()
    ).not.toContain('storytype-filter-bar__choice--discreet');
  });

  it('presses a pill and emits its filter', async () => {
    const wrapper = mount(FilterBar, { props: filterBarMock });
    await pills(wrapper)[3]?.trigger('click');
    await pills(wrapper)[7]?.trigger('click');
    expect(wrapper.emitted('update:filter')).toEqual([
      [{ kind: 'station', value: 3 }],
      [{ kind: 'badge', value: 'simulated' }],
    ]);
  });

  it('marks the pill of the filter on, and clears it when pressed again', async () => {
    const wrapper = mount(FilterBar, { props: { ...filterBarMock, ...filterBarStationModels } });
    expect(pills(wrapper)[3]?.attributes('aria-pressed')).toBe('true');
    await pills(wrapper)[3]?.trigger('click');
    expect(wrapper.emitted('update:filter')).toEqual([[null]]);
  });

  it('shows "show everything again" only while a filter is on', async () => {
    expect(
      mount(FilterBar, { props: filterBarMock }).find('.storytype-filter-bar__show-all').exists()
    ).toBe(false);
    const wrapper = mount(FilterBar, { props: { ...filterBarMock, ...filterBarBadgeModels } });
    const showAll = wrapper.find('.storytype-filter-bar__show-all');
    expect(showAll.text()).toBe('Show everything again');
    await showAll.trigger('click');
    expect(wrapper.emitted('update:filter')).toEqual([[null]]);
  });

  it('takes the labels of another language', () => {
    const wrapper = mount(FilterBar, {
      props: { ...filterBarMock, labels: USE_CASE_LABELS_PT_BR },
    });
    expect(wrapper.find('legend').text()).toBe('Ver só os casos com história em');
  });
});
