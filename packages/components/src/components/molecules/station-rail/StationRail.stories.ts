import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { generateMockData, stationRailLitMock, stationRailMarkedMock } from './StationRail.mock';
import StationRail from './StationRail.vue';

/**
 * StationRail — the production line of one use case.
 *
 * Objective: show at a glance where each story of a use case is stopped and
 * which stations all of them, or part of them, have already passed.
 */
const meta: Meta<typeof StationRail> = {
  title: '02 - Molecules/StationRail',
  component: StationRail,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'One stop per station (the grid has as many columns as `stations`). The line is green where every ' +
          'story passed, striped where part of them did. Chips of stories with `markedBadge` are marked; ' +
          '`litStories` lights some chips and dims the others. Chip events carry the story and the element; ' +
          '`markerCenters()` gives the x centre of each point.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    onChipEnter: fn(),
    onChipLeave: fn(),
    onChipFocus: fn(),
    onChipBlur: fn(),
    onChipClick: fn(),
  },
  render: args => ({
    components: { StationRail },
    setup: () => ({ args }),
    template:
      '<StationRail v-bind="args" @chip-click="(story, event) => event.preventDefault()" />',
  }),
} satisfies Meta<typeof StationRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('list', { name: 'Production line of The orders' })).toBeVisible();
    const chip = canvas.getByRole('link', { name: 'AD-03 Cancel a served order' });
    await userEvent.hover(chip);
    await expect(args.onChipEnter).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'HU-AD-03' }),
      chip
    );
    await userEvent.unhover(chip);
    await expect(args.onChipLeave).toHaveBeenCalled();
    await userEvent.click(chip);
    await expect(args.onChipClick).toHaveBeenCalled();
  },
};

export const Marked: Story = {
  args: { ...stationRailMarkedMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.storytype-story-chip--marked')).toHaveLength(2);
  },
};

export const Lit: Story = {
  args: { ...stationRailLitMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.storytype-story-chip--dimmed')).toHaveLength(1);
  },
};

export const InPortuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR, useCaseTitle: 'Os pedidos' },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('Specified: todas já passaram')
    ).toBeInTheDocument();
  },
};
