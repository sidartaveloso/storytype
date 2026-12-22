import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { castMapPtBrMock, castMapSelectedMock, generateMockData } from './CastMap.mock';
import CastMap from './CastMap.vue';

/**
 * CastMap — the cast of a system tied together through the system itself.
 *
 * Objective: show who talks to whom, and let the reader pick a character to
 * see their stories.
 */
const meta: Meta<typeof CastMap> = {
  title: '02 - Molecules/CastMap',
  component: CastMap,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One row per line of `map`: the stops in order, with what one does to the next over the ' +
          'arrow, and an optional note under the row. Characters are buttons (avatar, who they ' +
          'play, how many stories); the system is a plain stop. Emits `select` with the id of the ' +
          'character.',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn() },
} satisfies Meta<typeof CastMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Cast map' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /Socrates/ }));
    await expect(args.onSelect).toHaveBeenCalledWith('socrates');
  },
};

export const OneSelected: Story = {
  args: { ...castMapSelectedMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: /Plato/, pressed: true })
    ).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...castMapPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', { name: 'Mapa do elenco' })
    ).toBeVisible();
  },
};
