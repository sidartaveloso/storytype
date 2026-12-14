import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { storyCardMock, storyCardWithTaskMock } from './StoryCard.mock';
import StoryCard from './StoryCard.vue';

const size = (width: number, height: number) => {
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
};

const settle = async () => {
  await nextTick();
  await nextTick();
};

describe('StoryCard', () => {
  afterEach(() => vi.restoreAllMocks());

  it('tells where the story is, why and what is next', () => {
    const wrapper = mount(StoryCard, { props: storyCardMock });
    const lines = wrapper.findAll('p').map(line => line.text());
    expect(lines[0]).toBe('HU-AD-02 · The orders');
    expect(lines[1]).toBe('Change the order before it is served');
    expect(lines[2]).toBe('Station 5: In use, with part at the next one');
    expect(lines[5]).toBe('No open task cites this story');
    expect(wrapper.attributes('role')).toBe('tooltip');
    expect(wrapper.attributes('id')).toBe('storytype-story-card');
    expect(wrapper.get('a').attributes('href')).toBe('#HU-AD-02');
  });

  it('lists the open tasks', () => {
    const wrapper = mount(StoryCard, { props: storyCardWithTaskMock });
    expect(wrapper.text()).toContain('Open tasks citing it: task-014');
  });

  it('hides without an anchor', () => {
    const wrapper = mount(StoryCard, { props: { ...storyCardMock, anchor: null } });
    expect(wrapper.attributes('hidden')).toBeDefined();
  });

  it('opens below the chip when it fits, centred and inside the viewport', async () => {
    size(340, 200);
    const wrapper = mount(StoryCard, { props: storyCardMock });
    await settle();
    expect(wrapper.element.style.top).toBe('68px');
    expect(wrapper.element.style.left).toBe('8px');
  });

  it('opens above the chip when there is no room below', async () => {
    size(340, 200);
    const bottom = window.innerHeight - 10;
    const wrapper = mount(StoryCard, {
      props: { ...storyCardMock, anchor: { top: bottom - 20, bottom, left: 400, width: 40 } },
    });
    await settle();
    expect(wrapper.element.style.top).toBe(`${bottom - 20 - 200 - 8}px`);
    expect(wrapper.element.style.left).toBe(`${Math.min(window.innerWidth - 348, 420 - 170)}px`);
  });

  it('emits enter, leave and go', async () => {
    const wrapper = mount(StoryCard, { props: storyCardMock });
    await wrapper.trigger('mouseenter');
    await wrapper.trigger('mouseleave');
    await wrapper.get('a').trigger('click');
    expect(wrapper.emitted('enter')).toHaveLength(1);
    expect(wrapper.emitted('leave')).toHaveLength(1);
    expect(wrapper.emitted('go')?.[0]?.[0]).toMatchObject({ id: 'HU-AD-02' });
  });
});
