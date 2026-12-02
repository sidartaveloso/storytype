import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { readerNavigationMock, readerNavigationPortugueseMock } from './ReaderNavigation.mock';
import ReaderNavigation from './ReaderNavigation.vue';

describe('ReaderNavigation', () => {
  it('lists the items with their number, title and subtitle, under the heading', () => {
    const wrapper = mount(ReaderNavigation, { props: readerNavigationMock });
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Contents');
    expect(wrapper.find('.storytype-reader-navigation__heading').text()).toBe('Clauses');
    const first = wrapper.findAll('button')[0];
    expect(first?.text()).toContain('1');
    expect(first?.text()).toContain('What the work is');
    expect(first?.text()).toContain('Scope of services');
  });

  it('marks the current item', () => {
    const wrapper = mount(ReaderNavigation, { props: readerNavigationMock });
    const current = wrapper.find('[aria-current="location"]');
    expect(current.text()).toContain('How and when you pay');
  });

  it('a click asks for the item', async () => {
    const wrapper = mount(ReaderNavigation, { props: readerNavigationMock });
    await wrapper.findAll('button')[3]?.trigger('click');
    expect(wrapper.emitted('select')).toEqual([['secrecy']]);
  });

  it('hides the number when the item says so, and takes other texts', () => {
    const wrapper = mount(ReaderNavigation, { props: readerNavigationPortugueseMock });
    expect(wrapper.find('.storytype-reader-navigation__number').exists()).toBe(false);
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Sumário');
  });

  it('takes the rendering of an item and the blocks around the list from slots', () => {
    const wrapper = mount(ReaderNavigation, {
      props: readerNavigationMock,
      slots: {
        before: '<p class="before">Summary</p>',
        item: '<template #item="{ item }"><b>{{ item.id }}</b></template>',
        after: '<p class="after">Parties</p>',
      },
    });
    expect(wrapper.find('.before').exists()).toBe(true);
    expect(wrapper.find('b').text()).toBe('scope');
    expect(wrapper.find('.after').exists()).toBe(true);
  });
});
