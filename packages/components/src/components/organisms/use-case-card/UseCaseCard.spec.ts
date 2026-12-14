import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  useCaseCardFilteredMock,
  useCaseCardMarkedMock,
  useCaseCardMock,
  useCaseCardNoPriorityMock,
} from './UseCaseCard.mock';
import type { UseCaseCardExposed } from './UseCaseCard.types';
import UseCaseCard from './UseCaseCard.vue';

describe('UseCaseCard', () => {
  it('shows the use case, its priority, the rail and the folded stories', () => {
    const wrapper = mount(UseCaseCard, { props: useCaseCardMock });
    expect(wrapper.element.tagName).toBe('ARTICLE');
    expect(wrapper.attributes('id')).toBe('lunch-orders');
    expect(wrapper.get('h3').text()).toBe('The orders');
    const priority = wrapper.get('.storytype-tag--soft');
    expect(priority.text()).toBe('Priority 1');
    expect(priority.attributes('title')).toBe('It is what the first week needs.');
    expect(wrapper.get('summary').text()).toBe('3 stories');
    expect(wrapper.get('details').attributes('open')).toBeUndefined();
    expect(wrapper.findAll('.storytype-story-row')).toHaveLength(3);
    expect(wrapper.findAll('.storytype-story-row__evidence')).toHaveLength(2);
  });

  it('says when there is no priority', () => {
    const tag = mount(UseCaseCard, { props: useCaseCardNoPriorityMock }).get(
      '.storytype-tag--muted'
    );
    expect(tag.text()).toBe('No priority');
    expect(tag.attributes('title')).toBe('Not in the priority order yet.');
  });

  it('marks chips, lights stories and hides the rows out of the filter', () => {
    expect(
      mount(UseCaseCard, { props: useCaseCardMarkedMock }).findAll('.storytype-story-chip--marked')
    ).toHaveLength(2);
    const filtered = mount(UseCaseCard, { props: useCaseCardFilteredMock });
    expect(filtered.findAll('.storytype-story-row--hidden')).toHaveLength(1);
    const lit = mount(UseCaseCard, {
      props: { ...useCaseCardMock, litStories: ['HU-AD-03'], arrivedStory: 'HU-AD-01' },
    });
    expect(lit.get('#HU-AD-03').classes()).toContain('storytype-story-row--lit');
    expect(lit.get('#HU-AD-01').classes()).toContain('storytype-story-row--arrived');
  });

  it('opens with the model and tells when the reader unfolds it', async () => {
    const wrapper = mount(UseCaseCard, { props: { ...useCaseCardMock, open: true } });
    const details = wrapper.get('details');
    expect(details.attributes('open')).toBeDefined();
    (details.element as HTMLDetailsElement).open = false;
    await details.trigger('toggle');
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
  });

  it('passes the events of the chips and the rows on', async () => {
    const wrapper = mount(UseCaseCard, { props: useCaseCardMock });
    const chip = wrapper.get('a[href="#HU-AD-01"]');
    await chip.trigger('mouseenter');
    await chip.trigger('click');
    await wrapper.get('#HU-AD-01').trigger('mouseenter');
    await wrapper.get('#HU-AD-01').trigger('mouseleave');
    await wrapper.get('.storytype-story-row__evidence').trigger('click');
    expect(wrapper.emitted('chipEnter')?.[0]?.[1]).toBe(chip.element);
    expect(wrapper.emitted('chipClick')).toHaveLength(1);
    expect(wrapper.emitted('storyEnter')).toHaveLength(1);
    expect(wrapper.emitted('storyLeave')).toHaveLength(1);
    expect(wrapper.emitted('evidence')?.[0]?.[0]).toMatchObject({ id: 'HU-AD-01' });
  });

  it('exposes the article and the centres of the stations', () => {
    const wrapper = mount(UseCaseCard, { props: useCaseCardMock });
    const exposed = wrapper.vm as unknown as UseCaseCardExposed;
    expect(exposed.element()).toBe(wrapper.element);
    expect(exposed.markerCenters()).toHaveLength(7);
  });
});
