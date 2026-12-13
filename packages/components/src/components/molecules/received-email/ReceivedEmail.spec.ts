import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import {
  emailRecoveryMock,
  receivedEmailBrandedMock,
  receivedEmailMock,
} from './ReceivedEmail.mock';
import ReceivedEmail from './ReceivedEmail.vue';

describe('ReceivedEmail', () => {
  it('shows the subject, the sender, the recipient and the paragraphs', () => {
    const wrapper = mount(ReceivedEmail, { props: receivedEmailMock });
    expect(wrapper.find('h2').text()).toBe('Recover your access');
    expect(wrapper.find('.storytype-received-email__who b').text()).toBe('Acme');
    expect(wrapper.find('.storytype-received-email__who small').text()).toBe('to Tales');
    expect(wrapper.findAll('.storytype-received-email__body p')).toHaveLength(3);
  });

  it('the code is in bold', () => {
    expect(mount(ReceivedEmail, { props: receivedEmailMock }).find('strong').text()).toBe('615284');
  });

  it('a button is heard, and the link is not followed', async () => {
    const wrapper = mount(ReceivedEmail, { props: receivedEmailMock });
    await wrapper.find('a').trigger('click');
    expect(wrapper.emitted('action')?.[0]?.[0]).toEqual(emailRecoveryMock.actions?.[0]);
  });

  it('another e-mail coming in sounds', async () => {
    const sounds = { play: vi.fn() };
    const wrapper = mount(ReceivedEmail, { props: { ...receivedEmailMock, sounds } });
    expect(sounds.play).not.toHaveBeenCalled();
    await wrapper.setProps({ email: { ...emailRecoveryMock, id: 'another' } });
    expect(sounds.play).toHaveBeenCalledWith('message-arrived');
  });

  it('the language, the brand and the texts come from whoever uses it', () => {
    const wrapper = mount(ReceivedEmail, { props: receivedEmailBrandedMock });
    expect(wrapper.find('header').text()).toBe('Correio');
    expect(wrapper.find('.storytype-received-email__who small').text()).toBe(
      'para platao@example.com'
    );
    expect(wrapper.find('time').text()).toBe('12:00');
  });
});
