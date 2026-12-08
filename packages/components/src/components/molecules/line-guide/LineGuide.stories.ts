import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { generateMockData, lineGuideOpenModels } from './LineGuide.mock';
import LineGuide from './LineGuide.vue';

/**
 * LineGuide — the explanation under the map of the production line.
 *
 * Objective: say what reaching each station means and how far the view can
 * be trusted, without taking the room of the map.
 */
const meta: Meta<typeof LineGuide> = {
  title: '02 - Molecules/LineGuide',
  component: LineGuide,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A `<details>`: the stations in a grid, the provenance (the day it was made, each line of ' +
          '`provenance`, each badge, the origin of each scenario, what no priority means) and the ' +
          'glossary in one paragraph. `v-model:open`.',
      },
    },
  },
  args: { ...generateMockData().props, 'onUpdate:open': fn() },
} satisfies Meta<typeof LineGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('What each station means and what can be trusted'));
    await expect(canvas.getByText(/who acts, what changes/)).toBeVisible();
    await expect(args['onUpdate:open']).toHaveBeenCalledWith(true);
  },
};

export const Open: Story = {
  args: { ...lineGuideOpenModels },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Made on 2026-12-08.')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...lineGuideOpenModels, labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Gerada em 08/12/2026.')).toBeVisible();
  },
};
