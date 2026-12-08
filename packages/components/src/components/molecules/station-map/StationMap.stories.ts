import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  generateMockData,
  stationMapMock,
  stationMapSelectedMock,
  stationMapShortMock,
} from './StationMap.mock';
import StationMap from './StationMap.vue';

/**
 * StationMap — the map of the production line, on top of the use case view.
 *
 * Objective: show at a glance where the stories of the whole system are
 * stopped, and let the reader pick a station to see only its use cases.
 */
const meta: Meta<typeof StationMap> = {
  title: '02 - Molecules/StationMap',
  component: StationMap,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An SVG road through the stations, laid out by `mapOf` and `roadOf`: the first half on ' +
          'the top row, the rest on the bottom row, coming back. Each circle has the count of stories ' +
          'stopped there; it grows with the count. `selected` outlines a station; `notes` writes a ' +
          'line under a station. Each station is a button (`select` with its index).',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn() },
} satisfies Meta<typeof StationMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('group', { name: 'Map of the production line' })
    ).toBeInTheDocument();
    const station = canvas.getByRole('button', { name: /Station 4, On the server/ });
    await userEvent.click(station);
    await expect(args.onSelect).toHaveBeenCalledWith(3);
    station.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelect).toHaveBeenCalledTimes(2);
  },
};

export const Selected: Story = {
  args: { ...stationMapSelectedMock },
  play: async ({ canvasElement }) => {
    const station = within(canvasElement).getByRole('button', { name: /Station 4/ });
    await expect(station).toHaveAttribute('aria-pressed', 'true');
    await expect(station).toHaveTextContent('2 with a simulated outside service');
  },
};

export const FourStations: Story = { args: { ...stationMapShortMock } };

export const InPortuguese: Story = {
  args: { ...stationMapMock, labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('group', { name: 'Mapa da linha de produção' })
    ).toBeInTheDocument();
  },
};

/** Clicking a station chooses it; clicking it again lets it go. */
export const ChoosingAStation: Story = {
  render: args => ({
    components: { StationMap },
    setup: () => {
      const selected = ref<number | null>(null);
      const select = (index: number) => {
        selected.value = selected.value === index ? null : index;
      };
      return { args, selected, select };
    },
    template: '<StationMap v-bind="args" :selected="selected" @select="select" />',
  }),
  play: async ({ canvasElement }) => {
    const station = within(canvasElement).getByRole('button', { name: /Station 2,/ });
    await userEvent.click(station);
    await expect(station).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(station);
    await expect(station).toHaveAttribute('aria-pressed', 'false');
  },
};
