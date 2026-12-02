import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import {
  audioTranscriptPlayerMock,
  audioTranscriptPlayerPortugueseMock,
  silentAudioUrl,
} from './AudioTranscriptPlayer.mock';
import { formatTime } from './AudioTranscriptPlayer.types';
import AudioTranscriptPlayer from './AudioTranscriptPlayer.vue';

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
});

describe('formatTime', () => {
  it('writes minutes and seconds, and hours when there are any', () => {
    expect(formatTime(7)).toBe('0:07');
    expect(formatTime(222.9)).toBe('3:42');
    expect(formatTime(3725)).toBe('1:02:05');
    expect(formatTime(Number.NaN)).toBe('0:00');
  });
});

describe('silentAudioUrl', () => {
  it('is a WAV data address', () => {
    expect(silentAudioUrl(1)).toMatch(/^data:audio\/wav;base64,UklGR/);
  });
});

describe('AudioTranscriptPlayer', () => {
  it('lists the lines, the first one current before anything plays', () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerMock() });
    const lines = wrapper.findAll('.storytype-audio-transcript-player__line');
    expect(lines).toHaveLength(5);
    expect(lines[0]?.attributes('aria-current')).toBe('true');
    expect(lines[0]?.text()).toContain('Ana');
  });

  it('a line takes the audio to its start and plays it', async () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerMock() });
    await wrapper.findAll('.storytype-audio-transcript-player__line')[2]?.trigger('click');
    expect(wrapper.emitted('seek')).toEqual([[9]]);
    expect(wrapper.emitted('update:current')?.at(-1)).toEqual(['l3']);
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();
    const lines = wrapper.findAll('.storytype-audio-transcript-player__line');
    expect(lines[1]?.classes()).toContain('storytype-audio-transcript-player__line--said');
  });

  it('skips back and forward, never before the start', async () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerMock() });
    await wrapper.find('[aria-label="Forward 15 seconds"]').trigger('click');
    await wrapper.find('[aria-label="Back 15 seconds"]').trigger('click');
    await wrapper.find('[aria-label="Back 15 seconds"]').trigger('click');
    expect(wrapper.emitted('seek')).toEqual([[15], [0], [0]]);
  });

  it('cycles the speeds', async () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerMock() });
    const speed = () => wrapper.find('[aria-label^="Speed"]');
    expect(speed().text()).toBe('1×');
    await speed().trigger('click');
    expect(speed().text()).toBe('1.25×');
  });

  it('follows a line picked from outside', async () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerMock() });
    await wrapper.setProps({ current: 'l4' });
    await nextTick();
    expect(wrapper.find('[aria-current="true"]').text()).toContain('becomes yours');
    expect(wrapper.emitted('seek')).toBeUndefined();
  });

  it('names its controls in any language', () => {
    const wrapper = mount(AudioTranscriptPlayer, { props: audioTranscriptPlayerPortugueseMock() });
    expect(wrapper.find('[aria-label="Tocar"]').exists()).toBe(true);
    expect(wrapper.find('ol').attributes('aria-label')).toBe('Transcrição');
  });
});
