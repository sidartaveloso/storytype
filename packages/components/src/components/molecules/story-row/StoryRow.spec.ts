import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  storyRowAtTheEndMock,
  storyRowBadgedMock,
  storyRowMock,
  storyRowNoCharacterMock,
  storyRowOffLineMock,
  storyRowWithTaskMock,
} from './StoryRow.mock';
import StoryRow from './StoryRow.vue';

const lines = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('li > span').map(span => span.text().replace(/\s+/g, ' '));

describe('StoryRow', () => {
  it('shows the story, where it is and what is next', () => {
    const wrapper = mount(StoryRow, { props: storyRowMock });
    expect(wrapper.attributes('id')).toBe('HU-HD-01');
    expect(wrapper.find('.storytype-tag--outline').text()).toBe('5. In use');
    expect(wrapper.find('strong').text()).toBe('Order the lunch');
    expect(lines(wrapper).some(text => /^Reaches people through: .+ \(ready\)/.test(text))).toBe(
      true
    );
    expect(wrapper.find('.storytype-story-row__alert').text()).toBe(
      'No open task cites this story'
    );
  });

  it('lists the open tasks, and nothing at the last station', () => {
    expect(lines(mount(StoryRow, { props: storyRowWithTaskMock }))).toContain(
      'Open tasks citing it: task-014 (in-progress)'
    );
    const atTheEnd = mount(StoryRow, { props: storyRowAtTheEndMock });
    expect(atTheEnd.text()).not.toContain('No open task');
  });

  it('shows the badges and the part ahead', () => {
    const wrapper = mount(StoryRow, { props: storyRowBadgedMock });
    expect(wrapper.find('.storytype-tag--dashed').text()).toBe('Simulated outside service');
  });

  it('says out of the line, with no surface, and the lack of task muted with no priority', () => {
    const wrapper = mount(StoryRow, { props: storyRowOffLineMock });
    expect(wrapper.find('.storytype-tag--outline').text()).toBe('Out of the line');
    expect(lines(wrapper)).toContain('No surface yet.');
    const lack = wrapper
      .findAll('li > span')
      .find(span => span.text() === 'No open task cites this story');
    expect(lack?.classes()).toContain('storytype-story-row__muted');
  });

  it('lists the characters with where the tie was read from, or the lack of one', () => {
    const wrapper = mount(StoryRow, { props: storyRowMock });
    const characters = wrapper.findAll('.storytype-tag--plain');
    expect(characters.map(tag => tag.text())).toEqual([
      'Popeye cast and code',
      'Olive Oyl cast and code',
    ]);
    const none = mount(StoryRow, { props: storyRowNoCharacterMock });
    expect(none.find('.storytype-story-row__alert').text()).toBe('No character in the cast');
    const replaced = mount(StoryRow, {
      props: storyRowMock,
      slots: { characters: '<em class="custom">mine</em>' },
    });
    expect(replaced.find('.custom').exists()).toBe(true);
  });

  it('emits evidence, enter and leave', async () => {
    const wrapper = mount(StoryRow, { props: { ...storyRowMock, labels: USE_CASE_LABELS_PT_BR } });
    const button = wrapper.get('button');
    expect(button.attributes('aria-label')).toBe(
      'Ver as evidências de HU-HD-01, estação a estação'
    );
    await button.trigger('click');
    await wrapper.trigger('mouseenter');
    await wrapper.trigger('mouseleave');
    expect(wrapper.emitted('evidence')).toHaveLength(1);
    expect(wrapper.emitted('enter')?.[0]?.[1]).toBe(wrapper.element);
    expect(wrapper.emitted('leave')).toHaveLength(1);
  });

  it('takes the lit, arrived and hidden states', () => {
    const wrapper = mount(StoryRow, {
      props: { ...storyRowMock, lit: true, arrived: true, hidden: true },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'storytype-story-row--lit',
        'storytype-story-row--arrived',
        'storytype-story-row--hidden',
      ])
    );
  });
});
