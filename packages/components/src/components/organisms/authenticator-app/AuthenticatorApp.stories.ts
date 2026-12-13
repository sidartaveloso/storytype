import type { Meta, StoryObj } from '@storybook/vue3';
import {
  createSoundLayer,
  createWebAudioEngine,
  installUnlock,
  memoryStorage,
  type SoundMap,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { expect, userEvent, within } from 'storybook/test';
import { computed, onBeforeUnmount, ref } from 'vue';
import type { SimulatedProductSound } from '../../../utils/simulated-product';
import { totp, verifyTotp } from '../../../utils/totp';
import SoundToggle from '../../atoms/sound-toggle/SoundToggle.vue';
import PhoneFrame from '../../molecules/phone-frame/PhoneFrame.vue';
import {
  AUTHENTICATOR_MOMENT,
  AUTHENTICATOR_SECRET,
  authenticatorAppBrandedMock,
  authenticatorAppEmptyMock,
  authenticatorAppEndingMock,
  generateMockData,
} from './AuthenticatorApp.mock';
import AuthenticatorApp from './AuthenticatorApp.vue';

/** The sounds of the simulators, each with why. */
const SIMULATOR_SOUNDS: SoundMap<SimulatedProductSound> = {
  definitions: [
    {
      movement: 'code-changed',
      sounds: ['synth/page-turn'],
      intent: 'The code turns over: a light page turn, the card of a new period.',
      nature: 'gesture',
      visualCue: 'The six digits change and the ring starts again.',
      gainDb: -8,
    },
    {
      movement: 'period-ending',
      sounds: ['synth/tick'],
      intent: 'A single tick: the code is about to change, hurry or wait.',
      nature: 'gesture',
      visualCue: 'The code and the ring turn to warning.',
      gainDb: -10,
    },
    {
      movement: 'message-arrived',
      sounds: ['synth/chime'],
      intent: 'A message on the phone: the familiar chime, short and soft.',
      nature: 'milestone',
      visualCue: 'The notification drops; the bubble pops in.',
      gainDb: -6,
    },
  ],
  silences: [
    {
      moment: 'Every second of the count',
      because: 'A sound per second would be a clock, not a cue.',
    },
  ],
};

function simulatorSounds() {
  const layer = createSoundLayer<SimulatedProductSound>({
    pack: SYNTHESIZED_SOUNDS,
    map: SIMULATOR_SOUNDS,
    engine: createWebAudioEngine(),
    storage: memoryStorage(),
    prefersReducedMotion: () => false,
  });
  return { layer, stop: installUnlock([document], layer) };
}

/**
 * AuthenticatorApp — an authenticator that works.
 *
 * Objective: the second factor of a demonstrated flow, where it really is — on
 * the phone. It receives the secret the system generated and shows the code of
 * the open standard (TOTP, RFC 6238), counting down and changing at the end of
 * the period. Neutral by default; the brand comes from whoever uses it. The
 * clock is injected, so the demonstration can move time forward.
 */
const meta: Meta<typeof AuthenticatorApp> = {
  title: '03 - Organisms/AuthenticatorApp',
  component: AuthenticatorApp,
  tags: ['autodocs'],
  args: { ...generateMockData().props },
  render: args => ({
    components: { AuthenticatorApp, PhoneFrame },
    setup: () => ({ args }),
    template: '<PhoneFrame><AuthenticatorApp v-bind="args" /></PhoneFrame>',
  }),
} satisfies Meta<typeof AuthenticatorApp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Three seconds to go: the code and the ring in warning. */
export const Ending: Story = { args: { ...authenticatorAppEndingMock } };

export const Branded: Story = { name: 'Branded (pt-BR)', args: { ...authenticatorAppBrandedMock } };

export const Empty: Story = { args: { ...authenticatorAppEmptyMock } };

/** Live: the real clock, and the sounds of the simulators. */
export const Live: Story = {
  render: () => ({
    components: { AuthenticatorApp, PhoneFrame, SoundToggle },
    setup() {
      const { layer, stop } = simulatorSounds();
      onBeforeUnmount(stop);
      return { layer, accounts: generateMockData().props.accounts };
    },
    template: `
      <div style="display: flex; gap: 16px; align-items: flex-start">
        <PhoneFrame><AuthenticatorApp :accounts="accounts" :sounds="layer" /></PhoneFrame>
        <SoundToggle :sounds="layer" show-label variant="outline" />
      </div>`,
  }),
};

/**
 * The two-factor flow: the system asks for the code, the person reads it on
 * the phone and types it. The clock moves forward; the old code is refused as
 * expired, a code that never was is not recognised, and the current one passes.
 */
export const TwoFactorFlow: Story = {
  name: 'Two-factor flow',
  render: () => ({
    components: { AuthenticatorApp, PhoneFrame, SoundToggle },
    setup() {
      const { layer, stop } = simulatorSounds();
      onBeforeUnmount(stop);
      const time = ref(AUTHENTICATOR_MOMENT);
      const typed = ref('');
      const verdict = ref('Type the code from the authenticator.');
      const accounts = [
        { id: 'acme', issuer: 'Acme', account: 'tales@example.com', secret: AUTHENTICATOR_SECRET },
      ];
      const reasons = {
        malformed: 'The code has six digits.',
        expired: 'This code expired. Use the one on screen now.',
        wrong: 'Code not recognised.',
      };
      const check = () => {
        const result = verifyTotp(AUTHENTICATOR_SECRET, typed.value, time.value);
        verdict.value = result.ok ? 'Signed in.' : reasons[result.reason];
      };
      const clock = computed(() => () => time.value);
      return {
        layer,
        accounts,
        clock,
        typed,
        verdict,
        check,
        forward: () => (time.value += 30_000),
      };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap">
        <PhoneFrame>
          <AuthenticatorApp :accounts="accounts" :clock="clock" :tick-ms="50" :sounds="layer" />
        </PhoneFrame>
        <form style="display: grid; gap: 10px; min-width: 260px" @submit.prevent="check">
          <b>Acme · Sign in</b>
          <label style="display: grid; gap: 4px">
            Code from the authenticator
            <input v-model="typed" inputmode="numeric" autocomplete="one-time-code" />
          </label>
          <button type="submit">Confirm</button>
          <button type="button" @click="forward">Move the clock 30 s</button>
          <p role="status" style="margin: 0">{{ verdict }}</p>
          <SoundToggle :sounds="layer" show-label variant="outline" />
        </form>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText('Code from the authenticator');
    const confirm = canvas.getByRole('button', { name: 'Confirm' });
    const old = totp(AUTHENTICATOR_SECRET, AUTHENTICATOR_MOMENT);

    await userEvent.click(canvas.getByRole('button', { name: 'Move the clock 30 s' }));
    const current = totp(AUTHENTICATOR_SECRET, AUTHENTICATOR_MOMENT + 30_000);
    await expect(
      await canvas.findByRole('button', { name: `Acme: ${current.split('').join(' ')}` })
    ).toBeInTheDocument();

    await userEvent.type(input, old);
    await userEvent.click(confirm);
    await expect(canvas.getByRole('status')).toHaveTextContent('This code expired');

    await userEvent.clear(input);
    await userEvent.type(input, current === '000000' ? '111111' : '000000');
    await userEvent.click(confirm);
    await expect(canvas.getByRole('status')).toHaveTextContent('Code not recognised.');

    await userEvent.clear(input);
    await userEvent.type(input, current);
    await userEvent.click(confirm);
    await expect(canvas.getByRole('status')).toHaveTextContent('Signed in.');
  },
};

/** Interaction — a tap on a code says it was copied. */
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const code = totp(AUTHENTICATOR_SECRET, AUTHENTICATOR_MOMENT);
    await userEvent.click(
      canvas.getByRole('button', { name: `Acme: ${code.split('').join(' ')}` })
    );
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied');
  },
};

/** Styles — in warning, the code takes `--storytype-authenticator-warn`. */
export const Styles: Story = {
  args: { ...authenticatorAppEndingMock },
  play: async ({ canvasElement }) => {
    const code = canvasElement.querySelector('.storytype-authenticator-app__code') as HTMLElement;
    await expect(getComputedStyle(code).color).toBe('rgb(214, 51, 108)');
  },
};
