import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { buttonIconOnlyMock, buttonPressedMock, generateMockData } from './Button.mock';
import type { ButtonProps } from './Button.types';
import Button from './Button.vue';

const mountButton = (props: ButtonProps = {}, text: string | null = 'Start') =>
  mount(Button, { props, slots: text === null ? {} : { default: text } });

describe('Button', () => {
  it('renders the slot text after the icon', () => {
    const wrapper = mountButton(generateMockData().props);
    expect(wrapper.text()).toBe('Start');
    expect(wrapper.find('svg.storytype-icon').exists()).toBe(true);
    expect(wrapper.find('.storytype-button__text').text()).toBe('Start');
  });

  it('defaults to an outlined, medium button that submits nothing', () => {
    const wrapper = mountButton();
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['storytype-button--outline', 'storytype-button--md'])
    );
    expect(wrapper.attributes('type')).toBe('button');
    expect(wrapper.find('svg').exists()).toBe(false);
  });

  it.each(['primary', 'ghost'] as const)('turns the %s variant into a modifier class', variant => {
    expect(mountButton({ variant }).classes()).toContain(`storytype-button--${variant}`);
  });

  it('draws a 16px icon when small, 18px otherwise', () => {
    const { icon } = generateMockData().props;
    expect(mountButton({ icon, size: 'sm' }).get('svg').attributes('width')).toBe('16');
    expect(mountButton({ icon }).get('svg').attributes('width')).toBe('18');
  });

  it('becomes icon-only without slot text, named by ariaLabel', () => {
    const wrapper = mountButton(buttonIconOnlyMock, null);
    expect(wrapper.classes()).toContain('storytype-button--icon-only');
    expect(wrapper.attributes('aria-label')).toBe('Next page');
    expect(wrapper.find('.storytype-button__text').exists()).toBe(false);
  });

  it('marks the current choice with aria-pressed', () => {
    const wrapper = mountButton(buttonPressedMock);
    expect(wrapper.classes()).toContain('storytype-button--pressed');
    expect(wrapper.attributes('aria-pressed')).toBe('true');
  });

  it('says aria-pressed="false" for a toggle that is not pressed, and nothing for a plain button', () => {
    expect(mountButton({ pressed: false }).attributes('aria-pressed')).toBe('false');
    expect(mountButton({ pressed: false }).classes()).not.toContain('storytype-button--pressed');
    expect(mountButton().attributes('aria-pressed')).toBeUndefined();
  });

  it('emits click with the event, and nothing while disabled', async () => {
    const enabled = mountButton();
    await enabled.trigger('click');
    expect(enabled.emitted('click')).toHaveLength(1);
    expect(enabled.emitted('click')?.[0]?.[0]).toBeInstanceOf(MouseEvent);

    const disabled = mountButton({ disabled: true });
    expect(disabled.attributes('disabled')).toBeDefined();
    await disabled.trigger('click');
    expect(disabled.emitted('click')).toBeUndefined();
  });
});
