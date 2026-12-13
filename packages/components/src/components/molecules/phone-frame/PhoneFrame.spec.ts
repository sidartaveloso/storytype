import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { phoneFrameNotifiedMock, phoneNotificationMock } from './PhoneFrame.mock';
import PhoneFrame from './PhoneFrame.vue';

describe('PhoneFrame', () => {
  it('shows what it is given on its screen, under the status bar', () => {
    const wrapper = mount(PhoneFrame, { slots: { default: '<p>On the screen</p>' } });
    expect(wrapper.find('.storytype-phone-frame__content').text()).toBe('On the screen');
    expect(wrapper.find('.storytype-phone-frame__time').text()).toBe('9:41');
    expect(wrapper.attributes('aria-label')).toBe('Phone');
  });

  it('the width sets the size; the height follows the proportion of a phone', () => {
    const wrapper = mount(PhoneFrame, { props: { width: 240 } });
    expect(wrapper.attributes('style')).toContain('--storytype-phone-width: 240px');
  });

  it('a notification drops over the screen, with the brand of who sends it', async () => {
    const wrapper = mount(PhoneFrame, { props: phoneFrameNotifiedMock });
    const note = wrapper.find('.storytype-phone-frame__notification');
    expect(note.text()).toContain('Messages');
    expect(note.text()).toContain(phoneNotificationMock.text);
    expect(note.attributes('style')).toContain('--storytype-sim-accent: #2e9e5b');
    await note.trigger('click');
    expect(wrapper.emitted('notification-click')).toHaveLength(1);
  });

  it('without a notification, nothing covers the screen', () => {
    expect(mount(PhoneFrame).find('.storytype-phone-frame__notification').exists()).toBe(false);
  });

  it('the battery never draws outside itself', () => {
    const wrapper = mount(PhoneFrame, { props: { battery: 140 } });
    expect(wrapper.find('.storytype-phone-frame__battery span').attributes('style')).toContain(
      'width: 100%'
    );
  });
});
