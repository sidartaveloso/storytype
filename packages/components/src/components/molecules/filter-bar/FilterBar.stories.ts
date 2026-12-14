import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import type { UseCaseFilter } from '../../../utils/use-case-view/use-case-view.types';
import { filterBarBadgeModels, filterBarVisibleMock, generateMockData } from './FilterBar.mock';
import FilterBar from './FilterBar.vue';

/**
 * FilterBar — the pills that choose what the use case view shows.
 *
 * Objective: see only the use cases with a story at one station, or with
 * one badge, and come back to everything with one click.
 */
const meta: Meta<typeof FilterBar> = {
  title: '02 - Molecules/FilterBar',
  component: FilterBar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One pill per station (`1. Specified (2)`) and per badge, built on the `Button` atom ' +
          '(`aria-pressed`). `v-model:filter`; pressing the pill that is on clears it. "Show ' +
          'everything again" appears while a filter is on. `discreet` (default) hides the pills ' +
          'from sight until the keyboard reaches them: the map does the same job for the mouse.',
      },
    },
  },
  args: { ...generateMockData().props, discreet: false, 'onUpdate:filter': fn() },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '4. On the server (2)' }));
    await expect(args['onUpdate:filter']).toHaveBeenCalledWith({ kind: 'station', value: 3 });
  },
};

export const BadgeChosen: Story = {
  args: { ...filterBarVisibleMock, ...filterBarBadgeModels },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: 'Simulated outside service (3)' })
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Show everything again' })).toBeVisible();
  },
};

/** Discreet: out of sight until Tab reaches it. */
export const Discreet: Story = {
  args: { discreet: true },
  render: args => ({
    components: { FilterBar },
    setup: () => ({ args }),
    template: '<div><button type="button">Before</button><FilterBar v-bind="args" /></div>',
  }),
  play: async ({ canvasElement }) => {
    const fieldset = canvasElement.querySelector('fieldset') as HTMLElement;
    await expect(fieldset.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    within(canvasElement).getByRole('button', { name: 'Before' }).focus();
    await userEvent.tab();
    await expect(fieldset.getBoundingClientRect().width).toBeGreaterThan(1);
  },
};

/** With v-model: press, press again, or show everything. */
export const Choosing: Story = {
  render: args => ({
    components: { FilterBar },
    setup: () => ({ args, filter: ref<UseCaseFilter>(null) }),
    template: '<FilterBar v-bind="args" v-model:filter="filter" />',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pill = canvas.getByRole('button', { name: '1. Specified (2)' });
    await userEvent.click(pill);
    await expect(pill).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(pill);
    await expect(pill).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(canvas.getByRole('button', { name: 'Simulated outside service (3)' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Show everything again' }));
    await expect(canvas.queryByRole('button', { name: 'Show everything again' })).toBeNull();
  },
};
