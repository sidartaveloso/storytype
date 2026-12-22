import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  documentToolbarMonochromeMock,
  documentToolbarPtBrMock,
  generateMockData,
} from './DocumentToolbar.mock';
import DocumentToolbar from './DocumentToolbar.vue';

/**
 * DocumentToolbar — the bar over a document shown in sheets.
 *
 * Objective: say what is on the desk and let the reader choose how it goes
 * to paper.
 */
const meta: Meta<typeof DocumentToolbar> = {
  title: '02 - Molecules/DocumentToolbar',
  component: DocumentToolbar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The format of the sheet, the title, the count of sheets with `details` after it, the ' +
          'switch between colour and black and white (`v-model:printMode`) and the print button ' +
          '(`print`). It hides itself on paper.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    'onUpdate:printMode': fn(),
    onPrint: fn(),
  },
} satisfies Meta<typeof DocumentToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Black and white' }));
    await expect(args['onUpdate:printMode']).toHaveBeenCalledWith('bw');
    await userEvent.click(canvas.getByRole('button', { name: 'Print' }));
    await expect(args.onPrint).toHaveBeenCalled();
  },
};

export const Monochrome: Story = {
  args: { ...documentToolbarMonochromeMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Black and white', pressed: true })
    ).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...documentToolbarPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Imprimir' })).toBeVisible();
  },
};
