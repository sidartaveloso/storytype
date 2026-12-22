import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import {
  documentAuthenticityPtBrMock,
  documentAuthenticitySupersededMock,
  generateMockData,
} from './DocumentAuthenticity.mock';
import DocumentAuthenticity from './DocumentAuthenticity.vue';

/**
 * DocumentAuthenticity — the validation sheet of a registered document.
 *
 * Objective: let whoever receives the document check that it is what was
 * registered and that it still stands.
 */
const meta: Meta<typeof DocumentAuthenticity> = {
  title: '02 - Molecules/DocumentAuthenticity',
  component: DocumentAuthenticity,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The code that opens the validation (`record.validationCode` or the `code` slot), the ' +
          'key, the status, the identifier, the version, the fingerprint and three steps to check.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof DocumentAuthenticity>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Validation code' })).toBeVisible();
    await expect(canvas.getByText('VALID')).toBeVisible();
  },
};

export const Superseded: Story = {
  args: { ...documentAuthenticitySupersededMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('SUPERSEDED')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...documentAuthenticityPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', { name: 'Validação de autenticidade' })
    ).toBeVisible();
  },
};
