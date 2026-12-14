import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { tagMock } from './Tag.mock';
import Tag from './Tag.vue';

describe('Tag', () => {
  it('shows the label with the look of the variant', () => {
    const wrapper = mount(Tag, { props: tagMock });
    expect(wrapper.text()).toBe('5. In use');
    expect(wrapper.classes()).toContain('storytype-tag--outline');
    expect(wrapper.element.tagName).toBe('SPAN');
  });

  it('puts the hint in the title and renders as the element asked', () => {
    const wrapper = mount(Tag, {
      props: { label: 'Priority 1', variant: 'soft', hint: 'First', as: 'p' },
    });
    expect(wrapper.attributes('title')).toBe('First');
    expect(wrapper.element.tagName).toBe('P');
    expect(wrapper.classes()).toContain('storytype-tag--soft');
  });

  it('takes rich content from the slot', () => {
    const wrapper = mount(Tag, { slots: { default: '<b>Socrates</b>' } });
    expect(wrapper.find('b').text()).toBe('Socrates');
  });
});
