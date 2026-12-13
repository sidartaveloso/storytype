import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import {
  generateMockData,
  phoneFrameDarkMock,
  phoneFrameNotifiedMock,
  phoneNotificationMock,
} from './PhoneFrame.mock';
import PhoneFrame from './PhoneFrame.vue';

/**
 * PhoneFrame — a phone around whatever is on its screen.
 *
 * Objective: show the part of a flow that happens outside the system being
 * demonstrated — the code in the authenticator, the text message, the e-mail —
 * where it really happens: on a phone. The screen is a slot; the notification
 * drops from the top and can be tapped.
 */
const meta: Meta<typeof PhoneFrame> = {
  title: '02 - Molecules/PhoneFrame',
  component: PhoneFrame,
  tags: ['autodocs'],
  args: { ...generateMockData().props },
  render: args => ({
    components: { PhoneFrame },
    setup: () => ({ args }),
    template: `
      <PhoneFrame v-bind="args">
        <div style="padding: 24px 18px; display: grid; gap: 10px">
          <b style="font-size: 1.4em">Home</b>
          <span style="opacity: .7">Whatever the story puts here is on the screen.</span>
        </div>
      </PhoneFrame>`,
  }),
} satisfies Meta<typeof PhoneFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Dark: Story = { args: { ...phoneFrameDarkMock } };

export const WithNotification: Story = { args: { ...phoneFrameNotifiedMock } };

/** Interaction — the notification arrives, and a tap is heard by whoever uses the phone. */
export const Interaction: Story = {
  render: () => ({
    components: { PhoneFrame },
    setup() {
      const notification = ref<typeof phoneNotificationMock | null>(null);
      const opened = ref(false);
      return { notification, opened, arrive: () => (notification.value = phoneNotificationMock) };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start">
        <PhoneFrame :notification="notification" @notification-click="opened = true; notification = null" />
        <div style="display: grid; gap: 8px">
          <button type="button" @click="arrive">Send the message</button>
          <p aria-live="polite">{{ opened ? 'Opened the message.' : 'Nothing opened yet.' }}</p>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Send the message' }));
    const note = await canvas.findByRole('button', { name: /Your sign-in code is 482913/ });
    await userEvent.click(note);
    await expect(canvas.getByText('Opened the message.')).toBeInTheDocument();
  },
};

/** Styles — the proportion of a phone: 9 by 19.5, whatever the width. */
export const Styles: Story = {
  args: { width: 200 },
  play: async ({ canvasElement }) => {
    const phone = within(canvasElement).getByRole('figure', { name: 'Phone' });
    const box = phone.getBoundingClientRect();
    await expect(Math.round(box.width)).toBe(200);
    await expect(Math.round(box.height)).toBe(Math.round((200 * 19.5) / 9));
  },
};
