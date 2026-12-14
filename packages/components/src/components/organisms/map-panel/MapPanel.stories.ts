import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import type { UseCaseFilter } from '../../../utils/use-case-view/use-case-view.types';
import {
  generateMockData,
  mapPanelMock,
  mapPanelStationModels,
  mapPanelUnmarkedMock,
} from './MapPanel.mock';
import MapPanel from './MapPanel.vue';

/**
 * MapPanel — the top panel of the use case view: where the stories are.
 *
 * Objective: show the whole line at once and let the reader narrow the view
 * to one station or one badge, from the map or from the keyboard.
 */
const meta: Meta<typeof MapPanel> = {
  title: '03 - Organisms/MapPanel',
  component: MapPanel,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A panel with `StationMap`, `StationLegend`, `FilterBar` and `LineGuide`, from one ' +
          '`UseCaseViewData`. `v-model:filter`: clicking a station on the map toggles its filter; ' +
          '`filtered` is emitted when a filter is set, so the page can scroll to what is left. ' +
          '`markedBadge` names the badge drawn as ~ and noted under each station of the map.',
      },
    },
  },
  args: { ...generateMockData().props, 'onUpdate:filter': fn(), onFiltered: fn() },
} satisfies Meta<typeof MapPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('region', { name: 'Where the 10 stories are' })
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: /Station 4, On the server/ }));
    await expect(args.onFiltered).toHaveBeenCalledWith({ kind: 'station', value: 3 });
  },
};

export const StationChosen: Story = {
  args: { ...mapPanelMock, ...mapPanelStationModels },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: 'Show everything again' })
    ).toBeVisible();
  },
};

export const NothingMarked: Story = { args: { ...mapPanelUnmarkedMock } };

export const InPortuguese: Story = {
  args: { ...mapPanelMock, labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', { name: 'Onde as 10 histórias estão' })
    ).toBeVisible();
  },
};

/** With v-model: a station from the map, then everything again. */
export const Filtering: Story = {
  render: args => ({
    components: { MapPanel },
    setup: () => ({ args, filter: ref<UseCaseFilter>(null) }),
    template: `<div>
      <MapPanel v-bind="args" v-model:filter="filter" />
      <p data-testid="filter">{{ filter ? filter.kind + ' ' + filter.value : 'everything' }}</p>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const station = canvas.getByRole('button', { name: /Station 1, Specified/ });
    await userEvent.click(station);
    await expect(canvas.getByTestId('filter')).toHaveTextContent('station 0');
    await expect(canvas.getByRole('button', { name: '1. Specified (2)' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Show everything again' }));
    await expect(canvas.getByTestId('filter')).toHaveTextContent('everything');
  },
};
