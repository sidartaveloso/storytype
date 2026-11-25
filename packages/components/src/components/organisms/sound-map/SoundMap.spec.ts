import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import {
  createMapControl,
  soundMapEntriesMock,
  soundMapFullMock,
  soundMapPortugueseMock,
} from './SoundMap.mock';
import SoundMap from './SoundMap.vue';

const MOVEMENTS = soundMapEntriesMock.map(entry => entry.movement);

const status = (wrapper: ReturnType<typeof mount>) =>
  wrapper.get('.storytype-sound-map__status').text();
const button = (wrapper: ReturnType<typeof mount>, name: string) => {
  const found = wrapper
    .findAll('button')
    .find(b => (b.attributes('aria-label') ?? b.text()) === name);
  if (!found) throw new Error(`No button named “${name}”`);
  return found;
};
const playingRows = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('[aria-current]').map(row => row.attributes('data-key'));

describe('SoundMap', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows each movement with its nature, intent and what the screen shows', () => {
    const wrapper = mount(SoundMap, {
      props: { sounds: createMapControl(MOVEMENTS), entries: soundMapEntriesMock },
    });
    const rows = wrapper.findAll('.storytype-sound-map__row');
    expect(rows).toHaveLength(soundMapEntriesMock.length);
    expect(rows[3]?.text()).toContain('Saved');
    expect(rows[3]?.text()).toContain('milestone');
    expect(rows[3]?.text()).toContain('synth/success');
    expect(rows[3]?.text()).toContain('On screen: A check mark and "Saved".');
    expect(button(wrapper, 'Play: Saved').exists()).toBe(true);
  });

  it('one button plays one sound, highlights its row and says so', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, { props: { sounds, entries: soundMapEntriesMock } });
    await button(wrapper, 'Play: Saved').trigger('click');
    expect(sounds.played).toEqual(['save']);
    expect(wrapper.emitted('play')).toEqual([['save', { kind: 'played' }]]);
    expect(status(wrapper)).toBe('Played: Saved');
    expect(playingRows(wrapper)).toEqual(['rest:save']);
  });

  it('says why a sound stayed silent, in words', async () => {
    const sounds = createMapControl(MOVEMENTS, { muted: true, volume: 0.6 });
    const wrapper = mount(SoundMap, { props: { sounds, entries: soundMapEntriesMock } });
    await button(wrapper, 'Play: Saved').trigger('click');
    expect(status(wrapper)).toBe('Saved stayed silent: the sound is muted');
  });

  it('plays all in sequence, one every interval, and the button stops it', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, {
      props: { sounds, entries: soundMapEntriesMock, interval: 500 },
    });
    expect(status(wrapper)).toContain('One sound every 0.5 seconds');
    await button(wrapper, 'Play all in sequence').trigger('click');
    expect(sounds.played).toEqual(['open-note']);
    expect(status(wrapper)).toBe('Playing 1 of 5: Open a note');
    expect(playingRows(wrapper)).toEqual(['rest:open-note']);
    expect(button(wrapper, 'Stop the sequence').exists()).toBe(true);

    vi.advanceTimersByTime(500);
    await nextTick();
    expect(sounds.played).toEqual(['open-note', 'check-item']);
    expect(playingRows(wrapper)).toEqual(['rest:check-item']);

    await button(wrapper, 'Stop the sequence').trigger('click');
    vi.advanceTimersByTime(2000);
    await nextTick();
    expect(sounds.played).toHaveLength(2);
    expect(playingRows(wrapper)).toEqual([]);
  });

  it('a sequence that reaches the end lets go of the highlight', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, {
      props: { sounds, entries: soundMapEntriesMock, interval: 100 },
    });
    await button(wrapper, 'Play all in sequence').trigger('click');
    vi.advanceTimersByTime(100 * soundMapEntriesMock.length);
    await nextTick();
    expect(sounds.played).toEqual(MOVEMENTS);
    expect(playingRows(wrapper)).toEqual([]);
    expect(button(wrapper, 'Play all in sequence').exists()).toBe(true);
  });

  it('groups the rows, each group with its own button', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, { props: { ...soundMapFullMock, sounds, interval: 100 } });
    const titles = wrapper.findAll('h2').map(h => h.text());
    expect(titles).toEqual([
      'The hand',
      'What happened',
      'Step by step',
      'Silent on purpose',
      'Credits',
    ]);
    await button(wrapper, 'Play the group: What happened').trigger('click');
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(sounds.played).toEqual(['save', 'all-done']);
  });

  it('plays the steps of a sequence, a step without a movement silent on purpose', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, {
      props: { ...soundMapFullMock, sounds, stepInterval: 100 },
    });
    expect(wrapper.find('h3').text()).toBe('A checklist, from first to last');
    await button(wrapper, 'Play the 4 steps: A checklist, from first to last').trigger('click');
    expect(wrapper.get('[aria-current="step"]').text()).toContain('Open the checklist.');
    vi.advanceTimersByTime(200);
    await nextTick();
    expect(status(wrapper)).toBe('Playing 3 of 4: Read the next one. · Silent on purpose');
    vi.advanceTimersByTime(200);
    await nextTick();
    expect(sounds.played).toEqual(['open-note', 'check-item', 'all-done']);
  });

  it('shows the silences and credits whoever made the sounds', () => {
    const wrapper = mount(SoundMap, { props: soundMapFullMock });
    expect(wrapper.get('.storytype-sound-map__silences').text()).toContain(
      'TypingA sound per key would be noise.'
    );
    const credits = wrapper.get('.storytype-sound-map__credits');
    expect(credits.text()).toContain('Sounds created by A. Example in example-sounds (MIT)');
    expect(credits.findAll('a').map(a => [a.text(), a.attributes('href')])).toEqual([
      ['example-sounds', 'https://example.com/sounds'],
      ["example-sounds's site", 'https://example.com'],
    ]);
  });

  it('the volume drives the layer and follows it', async () => {
    const sounds = createMapControl(MOVEMENTS);
    const wrapper = mount(SoundMap, { props: { sounds, entries: soundMapEntriesMock } });
    const range = wrapper.get('input[type="range"]');
    await range.setValue('0.25');
    expect(sounds.preferences().volume).toBe(0.25);
    sounds.setVolume(1);
    await nextTick();
    expect(range.attributes('aria-valuetext')).toBe('100%');
  });

  it('shows the reduced motion switch only when it is bound', async () => {
    const unbound = mount(SoundMap, { props: soundMapFullMock });
    expect(unbound.find('input[type="checkbox"]').exists()).toBe(false);
    const bound = mount(SoundMap, { props: { ...soundMapFullMock, reducedMotion: false } });
    await bound.get('input[type="checkbox"]').setValue(true);
    expect(bound.emitted('update:reducedMotion')).toEqual([[true]]);
  });

  it('speaks any language', async () => {
    const sounds = createMapControl(MOVEMENTS, { muted: true, volume: 0.6 });
    const wrapper = mount(SoundMap, { props: { ...soundMapPortugueseMock, sounds } });
    expect(button(wrapper, 'Ouvir todos em sequência').exists()).toBe(true);
    expect(button(wrapper, 'Ouvir os 4 passos: A checklist, from first to last').exists()).toBe(
      true
    );
    expect(wrapper.text()).toContain('Sons criados por A. Example no example-sounds (MIT)');
    await button(wrapper, 'Ouvir: Saved').trigger('click');
    expect(status(wrapper)).toBe('Saved ficou em silêncio: o som está silenciado');
  });
});
