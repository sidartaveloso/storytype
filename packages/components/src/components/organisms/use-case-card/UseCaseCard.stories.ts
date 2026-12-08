import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  generateMockData,
  useCaseCardFilteredMock,
  useCaseCardMarkedMock,
  useCaseCardNoPriorityMock,
} from './UseCaseCard.mock';
import UseCaseCard from './UseCaseCard.vue';

/**
 * UseCaseCard — one use case on the production line.
 *
 * Objective: show where the stories of a use case are, whether it is a
 * priority, and, unfolded, what each story still needs.
 */
const meta: Meta<typeof UseCaseCard> = {
  title: '03 - Organisms/UseCaseCard',
  component: UseCaseCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An `article` (id `<scenario>-<use case>`, for the priority order to link to) with the title and the ' +
          'priority on the left and, on the right, the rail and the folded list of stories (`v-model:open`). ' +
          'A single column under 860px. The chip and row events come out as they are; `markerCenters()` and ' +
          '`element()` are exposed for the evidence trail.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    ...generateMockData().models,
    onChipEnter: fn(),
    onChipClick: fn(),
    onEvidence: fn(),
    'onUpdate:open': fn(),
  },
} satisfies Meta<typeof UseCaseCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'The orders' })).toBeVisible();
    await expect(canvas.getByText('Priority 1')).toBeVisible();
    await userEvent.hover(canvas.getByRole('link', { name: 'HD-03 Cancel a served order' }));
    await expect(args.onChipEnter).toHaveBeenCalled();
    await userEvent.click(canvas.getByText('3 stories'));
    await expect(args['onUpdate:open']).toHaveBeenCalledWith(true);
    await userEvent.click(
      canvas.getByRole('button', { name: 'See the evidence of HU-HD-01, station by station' })
    );
    await expect(args.onEvidence).toHaveBeenCalled();
  },
};

export const Open: Story = {
  args: { open: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('#HU-HD-01 strong')).toBeVisible();
  },
};

export const Marked: Story = {
  args: { ...useCaseCardMarkedMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.storytype-story-chip--marked')).toHaveLength(2);
  },
};

export const NoPriority: Story = {
  args: { ...useCaseCardNoPriorityMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No priority')).toHaveAttribute(
      'title',
      'Not in the priority order yet.'
    );
  },
};

export const FilteredByBadge: Story = {
  args: { ...useCaseCardFilteredMock, open: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('#HU-HD-06')).not.toBeVisible();
    await expect(canvasElement.querySelector('#HU-HD-04')).toBeVisible();
  },
};

export const CharactersLit: Story = {
  args: { litStories: ['HU-HD-01', 'HU-HD-02'], open: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.storytype-story-chip--dimmed')).toHaveLength(1);
    await expect(canvasElement.querySelectorAll('.storytype-story-row--lit')).toHaveLength(2);
  },
};

export const InPortuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR, noPriority: 'Ainda fora da ordem de prioridade.' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Prioridade 1')).toBeVisible();
    await expect(within(canvasElement).getByText('3 histórias')).toBeVisible();
  },
};
