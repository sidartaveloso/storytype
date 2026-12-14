import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { storyChipAheadMock, storyChipMarkedMock, storyChipMock } from './StoryChip.mock';
import StoryChip from './StoryChip.vue';

describe('StoryChip', () => {
  it('links to the story with its short id and the title for screen readers', () => {
    const wrapper = mount(StoryChip, { props: storyChipMock });
    expect(wrapper.attributes('href')).toBe('#HU-AD-01');
    expect(wrapper.attributes('title')).toBe('Order the lunch');
    expect(wrapper.text()).toMatch(/^AD-01\s+Order the lunch$/);
  });

  it('shows › when part of it is ahead, ~ when marked', () => {
    expect(mount(StoryChip, { props: storyChipAheadMock }).text()).toMatch(/^AD-02›/);
    const marked = mount(StoryChip, { props: storyChipMarkedMock });
    expect(marked.text()).toMatch(/^AD-04~/);
    expect(marked.classes()).toContain('storytype-story-chip--marked');
  });

  it('takes another href', () => {
    const wrapper = mount(StoryChip, { props: { ...storyChipMock, href: '/stories/1' } });
    expect(wrapper.attributes('href')).toBe('/stories/1');
  });
});
