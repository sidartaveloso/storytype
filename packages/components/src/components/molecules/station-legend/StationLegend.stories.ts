import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import {
  generateMockData,
  stationLegendDotsOnlyMock,
  stationLegendPtBrMock,
} from './StationLegend.mock';
import StationLegend from './StationLegend.vue';

/**
 * StationLegend — the key under the map of the production line.
 *
 * Objective: tell what the colours of the stations and the marks on the
 * chips mean, in one line.
 */
const meta: Meta<typeof StationLegend> = {
  title: '02 - Molecules/StationLegend',
  component: StationLegend,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Three dots (occupied, passed, not reached) and two sample chips drawn by `StoryChip`: ' +
          'with part ahead (`07›`) and marked (`07~`). The chips are hidden from screen readers and ' +
          'out of the tab order; `showAhead` and `showMarked` leave them out.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof StationLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('a story is stopped here')).toBeInTheDocument();
    await expect(canvas.queryAllByRole('link')).toHaveLength(0);
  },
};

export const DotsOnly: Story = {
  args: { ...stationLegendDotsOnlyMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.storytype-story-chip')).toHaveLength(0);
  },
};

export const InPortuguese: Story = {
  args: { ...stationLegendPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText(/com serviço de fora simulado/)
    ).toBeInTheDocument();
  },
};
