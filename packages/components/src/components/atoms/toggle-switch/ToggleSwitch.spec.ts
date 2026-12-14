import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  toggleSwitchIconOnlyMock,
  toggleSwitchMock,
  toggleSwitchOnMock,
} from './ToggleSwitch.mock';
import ToggleSwitch from './ToggleSwitch.vue';

describe('ToggleSwitch', () => {
  it('is a switch named by its label, off by default', () => {
    const wrapper = mount(ToggleSwitch, { props: toggleSwitchMock });
    expect(wrapper.attributes('role')).toBe('switch');
    expect(wrapper.attributes('aria-checked')).toBe('false');
    expect(wrapper.text()).toBe('Read in plain words');
  });

  it('a click asks for the other state', async () => {
    const wrapper = mount(ToggleSwitch, { props: toggleSwitchOnMock });
    expect(wrapper.attributes('aria-checked')).toBe('true');
    await wrapper.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]]);
  });

  it('with the name hidden, it keeps it as the accessible name', () => {
    const wrapper = mount(ToggleSwitch, { props: toggleSwitchIconOnlyMock });
    expect(wrapper.text()).toBe('');
    expect(wrapper.attributes('aria-label')).toBe('Show the navigation');
    expect(wrapper.classes()).toContain('storytype-toggle-switch--sm');
  });

  it('disabled, it does not switch', async () => {
    const wrapper = mount(ToggleSwitch, { props: { ...toggleSwitchMock, disabled: true } });
    await wrapper.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
