import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import {
  documentCoverDraftMock,
  documentCoverPtBrMock,
  documentCoverRevokedMock,
  generateMockData,
} from './DocumentCover.mock';
import DocumentCover from './DocumentCover.vue';

/**
 * DocumentCover — the cover of a document with its registration.
 *
 * Objective: tell at first sight what the document is, which version it is
 * and whether it is registered.
 */
const meta: Meta<typeof DocumentCover> = {
  title: '02 - Molecules/DocumentCover',
  component: DocumentCover,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Goes on the first sheet of a document. With `record`, shows the identifier, the ' +
          'validation key, the version, the day and who answers for it; without it, the document ' +
          'is a draft. A version that is superseded or revoked says so in place of "registered".',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof DocumentCover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('REGISTERED DOCUMENT')).toBeVisible();
    await expect(canvas.getByText('AGORA-0000-0000-0001')).toBeVisible();
  },
};

export const Draft: Story = {
  args: { ...documentCoverDraftMock, record: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('DRAFT')).toBeVisible();
  },
};

export const Revoked: Story = {
  args: { ...documentCoverRevokedMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('REVOKED')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...documentCoverPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('DOCUMENTO REGISTRADO')).toBeVisible();
  },
};
