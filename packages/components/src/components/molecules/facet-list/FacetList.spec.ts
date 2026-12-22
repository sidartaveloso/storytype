import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { facetListCastMock, facetListMock, facetListTasksMock } from './FacetList.mock';
import FacetList from './FacetList.vue';

describe('FacetList', () => {
  it('lists the entries under the heading, each with its count', () => {
    const wrapper = mount(FacetList, { props: facetListMock });
    expect(wrapper.find('h2').text()).toBe('Who acts');
    const first = wrapper.find('[data-facet="Regular"]');
    expect(first.text()).toContain('Regular');
    expect(first.find('.storytype-facet-list__count').text()).toBe('2');
    expect(first.attributes('aria-pressed')).toBe('false');
  });

  it('asks for an entry when it is picked', async () => {
    const wrapper = mount(FacetList, { props: facetListMock });
    await wrapper.find('[data-facet="Cook"]').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['Cook']]);
  });

  it('marks the picked entry and shows the avatar and the part of a character', () => {
    const wrapper = mount(FacetList, { props: facetListCastMock });
    const socrates = wrapper.find('[data-facet="socrates"]');
    expect(socrates.attributes('aria-pressed')).toBe('true');
    expect(socrates.find('img').attributes('src')).toContain('socrates.jpg');
    expect(socrates.text()).toContain('Regular who orders the lunch');
    expect(wrapper.find('[data-facet="thales"] .storytype-facet-list__image--initial').text()).toBe(
      'T'
    );
  });

  it('as chips, draws dashed the entry that picks nothing and keeps its hint', () => {
    const wrapper = mount(FacetList, { props: facetListTasksMock });
    const empty = wrapper.find('[data-facet="task-016"]');
    expect(empty.classes()).toContain('storytype-facet-list__entry--empty');
    expect(empty.attributes('title')).toContain('cites no story yet');
    expect(wrapper.find('img').exists()).toBe(false);
  });
});
