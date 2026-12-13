import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import {
  receivedSmsBrandedMock,
  receivedSmsMock,
  receivedSmsPlainMock,
  smsMessagesMock,
} from './ReceivedSms.mock';
import ReceivedSms from './ReceivedSms.vue';

describe('ReceivedSms', () => {
  it('shows the sender and each message, with its time', () => {
    const wrapper = mount(ReceivedSms, { props: receivedSmsMock });
    expect(wrapper.find('.storytype-received-sms__from b').text()).toBe('Acme');
    expect(wrapper.findAll('.storytype-received-sms__bubble')).toHaveLength(2);
    expect(wrapper.findAll('.storytype-received-sms__when')[1]?.text()).toMatch(
      /Text message · 12:00\s?PM/
    );
  });

  it('the code is in bold, and a tap on it is heard', async () => {
    const wrapper = mount(ReceivedSms, { props: receivedSmsMock });
    const codes = wrapper.findAll('.storytype-received-sms__code');
    expect(codes.map(c => c.text())).toEqual(['482913', '107355']);
    await codes[1]?.trigger('click');
    expect(wrapper.emitted('code-click')?.[0]?.[0]).toBe('107355');
    expect(wrapper.find('[role="status"]').text()).toBe('Copied');
  });

  it('a message without a code has nothing in bold', () => {
    expect(
      mount(ReceivedSms, { props: receivedSmsPlainMock })
        .find('.storytype-received-sms__code')
        .exists()
    ).toBe(false);
  });

  it('a new message at the end sounds and pops; the first ones do not', async () => {
    const sounds = { play: vi.fn() };
    const wrapper = mount(ReceivedSms, {
      props: { ...receivedSmsMock, messages: smsMessagesMock.slice(0, 1), sounds },
    });
    expect(sounds.play).not.toHaveBeenCalled();
    await wrapper.setProps({ messages: smsMessagesMock });
    expect(sounds.play).toHaveBeenCalledWith('message-arrived');
    expect(wrapper.findAll('.storytype-received-sms__message')[1]?.classes()).toContain(
      'storytype-received-sms__message--new'
    );
  });

  it('muted, it arrives in silence', async () => {
    const sounds = { play: vi.fn() };
    const wrapper = mount(ReceivedSms, {
      props: { ...receivedSmsMock, messages: [], sounds, muted: true },
    });
    await wrapper.setProps({ messages: smsMessagesMock });
    expect(sounds.play).not.toHaveBeenCalled();
  });

  it('the language, the brand and the texts come from whoever uses it', () => {
    const wrapper = mount(ReceivedSms, { props: receivedSmsBrandedMock });
    expect(wrapper.find('.storytype-received-sms__when').text()).toBe('Mensagem de texto · 12:00');
    expect(wrapper.find('.storytype-received-sms__from small').text()).toBe('Mensagens');
    expect(wrapper.attributes('style')).toContain('--storytype-sim-accent: #13263f');
  });
});
