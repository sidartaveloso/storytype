import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { facetListCastMock, facetListTasksMock, generateMockData } from './FacetList.mock';
import FacetList from './FacetList.vue';

/**
 * FacetList — a group of things the stories of a view are picked by.
 *
 * Objective: let the reader find the stories of someone or of something in
 * one touch, and see at a glance how many each entry picks.
 */
const meta: Meta<typeof FacetList> = {
  title: '02 - Molecules/FacetList',
  component: FacetList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A heading and one button per entry with its count. `rows` shows the picture and the ' +
          'detail of each entry; `chips` puts short pills side by side. The entry that picks ' +
          'nothing is dashed. Emits `select` with the id; the parent keeps what is picked.',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn() },
} satisfies Meta<typeof FacetList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Cook/ }));
    await expect(args.onSelect).toHaveBeenCalledWith('Cook');
  },
};

export const CastWithOnePicked: Story = {
  args: { ...facetListCastMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: /Socrates/, pressed: true })
    ).toBeVisible();
  },
};

export const TasksAsChips: Story = {
  args: { ...facetListTasksMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /016/ })).toHaveAttribute(
      'title',
      expect.stringContaining('cites no story yet')
    );
  },
};
