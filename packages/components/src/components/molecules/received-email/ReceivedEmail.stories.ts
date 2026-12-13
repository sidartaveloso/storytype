import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import PhoneFrame from '../phone-frame/PhoneFrame.vue';
import { generateMockData, receivedEmailBrandedMock } from './ReceivedEmail.mock';
import ReceivedEmail from './ReceivedEmail.vue';

/**
 * ReceivedEmail — the e-mail a flow depends on: the link to confirm, the code
 * to recover the access.
 *
 * Objective: show it as the person reads it, on the phone, with the code in
 * bold and the button the system sent. The button is heard; the link is not
 * followed, so the demonstration stays where it is.
 */
const meta: Meta<typeof ReceivedEmail> = {
  title: '02 - Molecules/ReceivedEmail',
  component: ReceivedEmail,
  tags: ['autodocs'],
  args: { ...generateMockData().props },
  render: args => ({
    components: { ReceivedEmail, PhoneFrame },
    setup: () => ({ args }),
    template: '<PhoneFrame><ReceivedEmail v-bind="args" /></PhoneFrame>',
  }),
} satisfies Meta<typeof ReceivedEmail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Branded: Story = { name: 'Branded (pt-BR)', args: { ...receivedEmailBrandedMock } };

/** Interaction — the button is heard, and the page does not leave. */
export const Interaction: Story = {
  render: args => ({
    components: { ReceivedEmail, PhoneFrame },
    setup: () => {
      const said = ref('Nothing tapped yet.');
      return { args, said };
    },
    template: `
      <div style="display: flex; gap: 24px; align-items: flex-start">
        <PhoneFrame><ReceivedEmail v-bind="args" @action="a => (said = 'Tapped: ' + a.label)" /></PhoneFrame>
        <p role="status">{{ said }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Reset the password' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Tapped: Reset the password');
  },
};

/** Styles — the button takes the brand's accent. */
export const Styles: Story = {
  args: { ...receivedEmailBrandedMock, email: { ...generateMockData().props.email } },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('link', { name: 'Reset the password' });
    await expect(getComputedStyle(button).backgroundColor).toBe('rgb(19, 38, 63)');
  },
};
