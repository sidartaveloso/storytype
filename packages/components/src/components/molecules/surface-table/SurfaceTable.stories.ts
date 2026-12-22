import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
  generateMockData,
  surfaceTablePtBrMock,
  surfaceTableSelectedMock,
} from './SurfaceTable.mock';
import SurfaceTable from './SurfaceTable.vue';

/**
 * SurfaceTable — the stories by surface.
 *
 * Objective: show, story by story, how far the branch of each surface has
 * gone, and why, so the reader sees which surface holds each story.
 */
const meta: Meta<typeof SurfaceTable> = {
  title: '02 - Molecules/SurfaceTable',
  component: SurfaceTable,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One row per story of the line that requires a surface, one column per surface. A cell ' +
          'holds the stage of the branch (the last one stands out), "not started", or a dash when ' +
          'the story does not require the surface; hovering it shows why. The header of a column ' +
          'asks to filter by the surface (`select`), and the id of a story asks to go to it (`go`).',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn(), onGo: fn() },
} satisfies Meta<typeof SurfaceTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('row')).toHaveLength(8);
    await userEvent.click(canvas.getByRole('button', { name: 'Panel' }));
    await expect(args.onSelect).toHaveBeenCalledWith('panel');
    await userEvent.click(canvas.getByRole('link', { name: 'AD-04' }));
    await expect(args.onGo).toHaveBeenCalledWith('HU-AD-04');
  },
};

export const Selected: Story = {
  args: { ...surfaceTableSelectedMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'MCP' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

export const InPortuguese: Story = {
  args: { ...surfaceTablePtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Histórias por superfície')).toBeInTheDocument();
  },
};
