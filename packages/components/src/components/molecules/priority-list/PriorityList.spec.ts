import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { priorityListMock } from './PriorityList.mock';
import PriorityList from './PriorityList.vue';

describe('PriorityList', () => {
  it('lists each priority with links to its use cases, the reason and the counts', () => {
    const items = mount(PriorityList, { props: priorityListMock }).findAll('li');
    expect(items).toHaveLength(2);
    expect(items[0]?.text()).toBe(
      'Lunch at the counter: The orders, Lunch at the counter: The tab. It is what the first week needs. ' +
        '6 stories; 4 with no open task citing it.'
    );
    const links = items[0]?.findAll('a') ?? [];
    expect(links.map(link => link.attributes('href'))).toEqual(['#lunch-orders', '#lunch-tab']);
    expect(items[1]?.text()).toContain('2 stories; 1 with no open task citing it.');
  });

  it('emits go with the anchor of the use case', async () => {
    const wrapper = mount(PriorityList, { props: priorityListMock });
    await wrapper.findAll('a')[1]?.trigger('click');
    expect(wrapper.emitted('go')).toEqual([['lunch-tab']]);
  });

  it('renders the before slot ahead of the list', () => {
    const wrapper = mount(PriorityList, {
      props: priorityListMock,
      slots: { before: '<div class="mascot">Hi</div>' },
    });
    expect(wrapper.element.firstElementChild?.className).toBe('mascot');
  });

  it('takes the labels of another language', () => {
    const wrapper = mount(PriorityList, {
      props: { ...priorityListMock, labels: USE_CASE_LABELS_PT_BR },
    });
    expect(wrapper.find('li').text()).toContain('6 histórias; 4 sem task aberta que a cite.');
  });
});
