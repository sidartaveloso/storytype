import type { Meta, StoryObj } from '@storybook/vue3';
import {
  createSoundLayer,
  createWebAudioEngine,
  installUnlock,
  memoryStorage,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { expect, userEvent, within } from 'storybook/test';
import { onBeforeUnmount, ref } from 'vue';
import type { SimulatedProductSound } from '../../../utils/simulated-product';
import type { PhoneNotification } from '../phone-frame/PhoneFrame.types';
import PhoneFrame from '../phone-frame/PhoneFrame.vue';
import {
  generateMockData,
  receivedSmsBrandedMock,
  receivedSmsPlainMock,
  smsMessagesMock,
} from './ReceivedSms.mock';
import type { SmsMessage } from './ReceivedSms.types';
import ReceivedSms from './ReceivedSms.vue';

/**
 * ReceivedSms — the text message that arrives during a flow.
 *
 * Objective: show the code or the warning a system sends by SMS where the
 * person reads it — on the phone, with the code in bold and easy to copy. A
 * message added at the end arrives with a pop and a sound.
 */
const meta: Meta<typeof ReceivedSms> = {
  title: '02 - Molecules/ReceivedSms',
  component: ReceivedSms,
  tags: ['autodocs'],
  args: { ...generateMockData().props },
  render: args => ({
    components: { ReceivedSms, PhoneFrame },
    setup: () => ({ args }),
    template: '<PhoneFrame><ReceivedSms v-bind="args" /></PhoneFrame>',
  }),
} satisfies Meta<typeof ReceivedSms>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutCode: Story = { args: { ...receivedSmsPlainMock } };

export const Branded: Story = { name: 'Branded (pt-BR)', args: { ...receivedSmsBrandedMock } };

/**
 * Arriving — the notification drops, the chime sounds, and the bubble pops in
 * the conversation.
 */
export const Arriving: Story = {
  render: () => ({
    components: { ReceivedSms, PhoneFrame },
    setup() {
      const layer = createSoundLayer<SimulatedProductSound>({
        pack: SYNTHESIZED_SOUNDS,
        map: {
          definitions: [
            {
              movement: 'message-arrived',
              sounds: ['synth/chime'],
              intent: 'A message on the phone: the familiar chime, short and soft.',
              nature: 'milestone',
              visualCue: 'The notification drops; the bubble pops in.',
              gainDb: -6,
            },
          ],
          silences: [],
        },
        engine: createWebAudioEngine(),
        storage: memoryStorage(),
        prefersReducedMotion: () => false,
      });
      onBeforeUnmount(installUnlock([document], layer));
      const messages = ref<SmsMessage[]>(smsMessagesMock.slice(0, 1));
      const notification = ref<PhoneNotification | null>(null);
      const send = () => {
        const next = smsMessagesMock[1] as SmsMessage;
        messages.value = [...messages.value, next];
        notification.value = {
          app: { name: 'Messages', icon: '💬', color: '#2e9e5b' },
          title: 'Acme',
          text: next.text,
        };
        setTimeout(() => (notification.value = null), 2500);
      };
      return { layer, messages, notification, send };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start">
        <PhoneFrame :notification="notification">
          <ReceivedSms from="Acme" :messages="messages" time-zone="UTC" :sounds="layer" />
        </PhoneFrame>
        <button type="button" @click="send">Send the sign-in code</button>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Send the sign-in code' }));
    await expect(await canvas.findByRole('button', { name: '107355' })).toBeInTheDocument();
  },
};

/** Interaction — a tap on the code copies it. */
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '107355' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied');
  },
};

/** Styles — the code is bold, underlined in the brand's colour. */
export const Styles: Story = {
  play: async ({ canvasElement }) => {
    const code = within(canvasElement).getByRole('button', { name: '482913' });
    await expect(getComputedStyle(code).fontWeight).toBe('700');
  },
};
