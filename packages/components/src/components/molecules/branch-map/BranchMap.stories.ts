import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { branchMapPtBrMock, branchMapSelectedMock, generateMockData } from './BranchMap.mock';
import BranchMap from './BranchMap.vue';

/**
 * BranchMap — the station where the line opens into one branch per surface.
 *
 * Objective: show, for each surface, how far its branch has gone for the
 * stories, and let the reader filter the view by a surface.
 */
const meta: Meta<typeof BranchMap> = {
  title: '02 - Molecules/BranchMap',
  component: BranchMap,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One lane per surface the stories require, in the order they first appear. Each lane ' +
          'counts the stories that have not started the branch and those at each stage; the last ' +
          'stage is the end of the branch. The surface is a button: it asks the view to filter by ' +
          'it (`select`), and the chosen one is pressed.',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn() },
} satisfies Meta<typeof BranchMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('button')).toHaveLength(4);
    await userEvent.click(canvas.getByRole('button', { name: /^E-mail/ }));
    await expect(args.onSelect).toHaveBeenCalledWith('e-mail');
  },
};

export const Selected: Story = {
  args: { ...branchMapSelectedMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /^E-mail/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

export const InPortuguese: Story = {
  args: { ...branchMapPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/um ramo por superfície/)).toBeInTheDocument();
  },
};
