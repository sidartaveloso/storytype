import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  castCardMock,
  castCardNoPortraitMock,
  castCardNoTestMock,
  castCardRealPersonMock,
} from './CastCard.mock';
import CastCard from './CastCard.vue';

describe('CastCard', () => {
  it('shows the portrait in grey with its credit, and the name read with the count', () => {
    const wrapper = mount(CastCard, { props: castCardMock });
    const image = wrapper.find('img');
    expect(image.attributes('alt')).toBe('Portrait of Socrates');
    expect(image.attributes('title')).toBe(
      'Socrates, in The History of Philosophy of Thomas Stanley (1655), by an unknown engraver, Public domain'
    );
    expect(wrapper.attributes('aria-label')).toBe('Socrates, 4 of 11 stories');
    expect(wrapper.attributes('tabindex')).toBe('0');
    expect(wrapper.find('h3').text()).toBe('Socrates');
  });

  it('counts the stories, lists them in the balloon and says how many came from the code', () => {
    const wrapper = mount(CastCard, { props: castCardMock });
    const count = wrapper.find('button');
    expect(count.text()).toBe('4 stories');
    expect(count.attributes('aria-haspopup')).toBe('true');
    const links = wrapper.findAll('[role="tooltip"] a');
    expect(links.map(link => link.attributes('href'))).toEqual([
      '#HU-AD-01',
      '#HU-AD-02',
      '#HU-AD-05',
      '#HU-AD-09',
    ]);
    expect(links[0]?.text()).toBe('HU-AD-01 Order the lunch');
    expect(wrapper.text()).toContain('(2 also read from the code)');
    expect(wrapper.text()).toContain('In 4 test files');
  });

  it('warns when the character is in no test and came only from the cast', () => {
    const wrapper = mount(CastCard, { props: castCardNoTestMock });
    expect(wrapper.find('.storytype-cast-card__no-test').text()).toBe('Not in any test');
    expect(wrapper.text()).toContain('(only from the cast)');
  });

  it('shows the initials without a portrait, and marks a real person', () => {
    const noPortrait = mount(CastCard, { props: castCardNoPortraitMock });
    expect(noPortrait.find('img').exists()).toBe(false);
    expect(noPortrait.find('.storytype-cast-card__initials').text()).toBe('T');
    const real = mount(CastCard, { props: castCardRealPersonMock });
    expect(real.find('h3 small').text()).toBe('(real person)');
  });

  it('emits enter and leave on the pointer and the focus', async () => {
    const wrapper = mount(CastCard, { props: castCardMock });
    await wrapper.trigger('mouseenter');
    await wrapper.trigger('mouseleave');
    await wrapper.trigger('focus');
    await wrapper.trigger('blur');
    expect(wrapper.emitted('enter')).toHaveLength(2);
    expect(wrapper.emitted('leave')).toHaveLength(2);
    expect(wrapper.emitted('enter')?.[0]).toEqual([castCardMock.member]);
  });

  it('goes to the first story from the count and to the chosen one from the balloon', async () => {
    const wrapper = mount(CastCard, { props: castCardMock });
    await wrapper.find('button').trigger('click');
    await wrapper.findAll('[role="tooltip"] a')[2]?.trigger('click');
    expect(wrapper.emitted('go')).toEqual([['HU-AD-01'], ['HU-AD-05']]);
  });

  it('lights up, speaks the language passed and shows the appearance slot', () => {
    const wrapper = mount(CastCard, {
      props: { ...castCardMock, lit: true, labels: USE_CASE_LABELS_PT_BR },
      slots: { appearance: '<p class="look">Pipe and anchor</p>' },
    });
    expect(wrapper.classes()).toContain('storytype-cast-card--lit');
    expect(wrapper.text()).toContain('4 histórias');
    expect(wrapper.find('.look').text()).toBe('Pipe and anchor');
  });
});
