import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { createToggleControl, soundToggleLabelledMock } from './SoundToggle.mock';
import SoundToggle from './SoundToggle.vue';

describe('SoundToggle', () => {
  it('with the sound on, it is named for what it does: mute', () => {
    const wrapper = mount(SoundToggle, { props: { sounds: createToggleControl() } });
    expect(wrapper.attributes('aria-label')).toBe('Mute sounds');
    expect(wrapper.classes()).toContain('storytype-button--icon-only');
    expect(wrapper.classes()).not.toContain('storytype-sound-toggle--muted');
  });

  it('a click toggles the layer and says the new state', async () => {
    const sounds = createToggleControl();
    const wrapper = mount(SoundToggle, { props: { sounds } });
    await wrapper.trigger('click');
    expect(sounds.preferences().muted).toBe(true);
    expect(wrapper.emitted('change')).toEqual([[true]]);
    expect(wrapper.attributes('aria-label')).toBe('Unmute sounds');
    expect(wrapper.classes()).toContain('storytype-sound-toggle--muted');
  });

  it('follows the layer when something else changes it, and stops when it goes away', async () => {
    const sounds = createToggleControl();
    const wrapper = mount(SoundToggle, { props: { sounds } });
    sounds.toggleMuted();
    await nextTick();
    expect(wrapper.attributes('aria-label')).toBe('Unmute sounds');
    wrapper.unmount();
    expect(() => sounds.toggleMuted()).not.toThrow();
  });

  it('two toggles on one layer always agree', async () => {
    const sounds = createToggleControl();
    const first = mount(SoundToggle, { props: { sounds } });
    const second = mount(SoundToggle, { props: { sounds } });
    await first.trigger('click');
    expect(second.attributes('aria-label')).toBe('Unmute sounds');
  });

  it('can show its name, in any language', () => {
    const wrapper = mount(SoundToggle, { props: soundToggleLabelledMock });
    expect(wrapper.text()).toBe('Silenciar sons');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });
});
