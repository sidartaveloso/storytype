import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { generateMockData, playbackPortugueseMock } from './PlaybackControls.mock';
import type { PlaybackControlsProps } from './PlaybackControls.types';
import PlaybackControls from './PlaybackControls.vue';

const mountControls = (extra: Partial<PlaybackControlsProps> = {}) =>
  mount(PlaybackControls, { props: { ...generateMockData().props, ...extra } });

const mainButton = (wrapper: ReturnType<typeof mountControls>) =>
  wrapper.get('.storytype-button--primary');

describe('PlaybackControls', () => {
  it.each([
    ['stopped', 'Start', 'start'],
    ['playing', 'Pause', 'pause'],
    ['paused', 'Resume', 'resume'],
    ['finished', 'Replay', 'replay'],
  ] as const)('%s: the main button is %s', async (state, label, command) => {
    const wrapper = mountControls({ state });
    expect(mainButton(wrapper).text()).toBe(label);
    await mainButton(wrapper).trigger('click');
    expect(wrapper.emitted('command')).toEqual([[command]]);
  });

  it('says where the playback is', () => {
    expect(mountControls({ index: 2 }).get('.storytype-playback-controls__position').text()).toBe(
      '3 of 5'
    );
  });

  it('does not go past either end', () => {
    const atStart = mountControls({ index: 0 });
    expect(atStart.get('[aria-label="Previous"]').attributes('disabled')).toBeDefined();
    expect(atStart.get('[aria-label="Next"]').attributes('disabled')).toBeUndefined();
    const atEnd = mountControls({ index: 4 });
    expect(atEnd.get('[aria-label="Next"]').attributes('disabled')).toBeDefined();
    expect(atEnd.get('[aria-label="Previous"]').attributes('disabled')).toBeUndefined();
  });

  it('steps back and forward', async () => {
    const wrapper = mountControls({ index: 2 });
    await wrapper.get('[aria-label="Previous"]').trigger('click');
    await wrapper.get('[aria-label="Next"]').trigger('click');
    expect(wrapper.emitted('command')).toEqual([['previous'], ['next']]);
  });

  it('closed, no control works', () => {
    const wrapper = mountControls({ state: 'closed', index: 2 });
    for (const button of wrapper.findAll('button')) {
      expect(button.attributes('disabled')).toBeDefined();
    }
  });

  it('takes its texts from labels and formatPosition', () => {
    const wrapper = mount(PlaybackControls, { props: playbackPortugueseMock });
    expect(wrapper.attributes('aria-label')).toBe('Reprodução');
    expect(mainButton(wrapper).text()).toBe('Retomar');
    expect(wrapper.find('[aria-label="Slide anterior"]').exists()).toBe(true);
    expect(wrapper.find('[aria-label="Próximo slide"]').exists()).toBe(true);
    expect(wrapper.get('.storytype-playback-controls__position').text()).toBe('Slide 3 de 5');
  });

  it('keeps the English defaults for the labels it is not given', () => {
    const wrapper = mountControls({ labels: { start: 'Go' } });
    expect(mainButton(wrapper).text()).toBe('Go');
    expect(wrapper.attributes('aria-label')).toBe('Playback');
  });
});
