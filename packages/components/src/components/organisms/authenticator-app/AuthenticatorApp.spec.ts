import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { totp } from '../../../utils/totp';
import {
  AUTHENTICATOR_MOMENT,
  AUTHENTICATOR_SECRET,
  authenticatorAccountsMock,
  authenticatorAppBrandedMock,
  authenticatorAppEmptyMock,
  authenticatorAppEndingMock,
  authenticatorAppMock,
} from './AuthenticatorApp.mock';
import AuthenticatorApp from './AuthenticatorApp.vue';

const shown = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('.storytype-authenticator-app__code').map(c => c.text().replace(' ', ''));

describe('AuthenticatorApp', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows the code of the open standard for each account, at the moment given', () => {
    const wrapper = mount(AuthenticatorApp, { props: authenticatorAppMock });
    expect(shown(wrapper)).toEqual(
      authenticatorAccountsMock.map(a => totp(a.secret, AUTHENTICATOR_MOMENT))
    );
    expect(wrapper.find('.storytype-authenticator-app__code').text()).toMatch(/^\d{3} \d{3}$/);
    expect(wrapper.find('[role="timer"]').attributes('aria-label')).toBe('Changes in 20 s');
  });

  it('near the end the code turns to warning', () => {
    const wrapper = mount(AuthenticatorApp, { props: authenticatorAppEndingMock });
    expect(wrapper.find('.storytype-authenticator-app__item--warn').exists()).toBe(true);
    expect(wrapper.find('[role="timer"]').attributes('aria-label')).toBe('Changes in 3 s');
  });

  it('with an injected clock, the code changes at the end of the period, with a sound', async () => {
    let fake = AUTHENTICATOR_MOMENT + 10_000;
    const sounds = { play: vi.fn() };
    const wrapper = mount(AuthenticatorApp, {
      props: {
        accounts: authenticatorAccountsMock.slice(0, 1),
        clock: () => fake,
        sounds,
        tickMs: 100,
      },
    });
    const before = shown(wrapper)[0];
    fake = AUTHENTICATOR_MOMENT + 20_000 - 1;
    await vi.advanceTimersByTimeAsync(100);
    expect(shown(wrapper)[0]).toBe(before);
    expect(sounds.play).toHaveBeenLastCalledWith('period-ending');
    fake = AUTHENTICATOR_MOMENT + 20_000;
    await vi.advanceTimersByTimeAsync(100);
    expect(shown(wrapper)[0]).toBe(totp(AUTHENTICATOR_SECRET, fake));
    expect(shown(wrapper)[0]).not.toBe(before);
    expect(sounds.play).toHaveBeenLastCalledWith('code-changed');
    expect(wrapper.emitted('code-change')).toHaveLength(2);
  });

  it('the warning sounds once per period, and nothing sounds when muted', async () => {
    let fake = AUTHENTICATOR_MOMENT + 10_000;
    const sounds = { play: vi.fn() };
    const wrapper = mount(AuthenticatorApp, {
      props: {
        accounts: authenticatorAccountsMock.slice(0, 1),
        clock: () => fake,
        sounds,
        tickMs: 100,
      },
    });
    for (const t of [16_000, 17_000, 18_000]) {
      fake = AUTHENTICATOR_MOMENT + t;
      await vi.advanceTimersByTimeAsync(100);
    }
    expect(sounds.play.mock.calls).toEqual([['period-ending']]);
    await wrapper.setProps({ muted: true });
    fake = AUTHENTICATOR_MOMENT + 21_000;
    await vi.advanceTimersByTimeAsync(100);
    expect(sounds.play).toHaveBeenCalledTimes(1);
  });

  it('a tap on a code says it was copied, and tells whoever uses it', async () => {
    const wrapper = mount(AuthenticatorApp, { props: authenticatorAppMock });
    await wrapper.find('.storytype-authenticator-app__code').trigger('click');
    expect(wrapper.emitted('copy')?.[0]?.[1]).toBe(
      totp(AUTHENTICATOR_SECRET, AUTHENTICATOR_MOMENT)
    );
    expect(wrapper.find('[role="status"]').text()).toBe('Copied');
    await vi.advanceTimersByTimeAsync(1_600);
    await nextTick();
    expect(wrapper.find('[role="status"]').exists()).toBe(false);
  });

  it('neutral by default; the brand and the texts come from whoever uses it', () => {
    expect(mount(AuthenticatorApp, { props: authenticatorAppMock }).find('h2').text()).toBe(
      'Authenticator'
    );
    const branded = mount(AuthenticatorApp, { props: authenticatorAppBrandedMock });
    expect(branded.find('h2').text()).toBe('Autenticador');
    expect(branded.attributes('style')).toContain('--storytype-sim-accent: #13263f');
    expect(branded.find('[role="timer"]').attributes('aria-label')).toBe('Muda em 20 s');
  });

  it('without accounts, it says so', () => {
    expect(mount(AuthenticatorApp, { props: authenticatorAppEmptyMock }).text()).toContain(
      'No accounts yet'
    );
  });
});
