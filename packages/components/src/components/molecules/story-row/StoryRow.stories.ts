import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  generateMockData,
  storyRowAtTheEndMock,
  storyRowBadgedMock,
  storyRowNoCharacterMock,
  storyRowOffLineMock,
  storyRowWithTaskMock,
} from './StoryRow.mock';
import StoryRow from './StoryRow.vue';

/**
 * StoryRow — one story in the list of its use case.
 *
 * Objective: say in one block where the story is, why it is stopped there,
 * what comes next and whether any open task is taking it there.
 */
const meta: Meta<typeof StoryRow> = {
  title: '02 - Molecules/StoryRow',
  component: StoryRow,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An `li` with the id of the story (a link `#id` lands on it and lights its background). ' +
          'The lack of an open task is in alert when the story has a priority. The characters line ' +
          '(the `characters` slot) shows only when `story.characters` is defined. `hasEvidence` adds a ' +
          'button that emits `evidence`; `lit`, `arrived` and `hidden` follow the page around it.',
      },
    },
  },
  args: { ...generateMockData().props, onEvidence: fn(), onEnter: fn(), onLeave: fn() },
  render: args => ({
    components: { StoryRow },
    setup: () => ({ args }),
    template: '<ol style="list-style: none; margin: 0; padding: 0"><StoryRow v-bind="args" /></ol>',
  }),
} satisfies Meta<typeof StoryRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('5. In use')).toBeVisible();
    await expect(canvas.getByText('No open task cites this story')).toBeVisible();
    await userEvent.click(
      canvas.getByRole('button', { name: 'See the evidence of HU-AD-01, station by station' })
    );
    await expect(args.onEvidence).toHaveBeenCalledWith(expect.objectContaining({ id: 'HU-AD-01' }));
    await userEvent.hover(canvas.getByText('Order the lunch'));
    await expect(args.onEnter).toHaveBeenCalled();
  },
};

export const WithPendingTask: Story = {
  args: { ...storyRowWithTaskMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('Open tasks citing it: task-014 (in-progress)')
    ).toBeVisible();
  },
};

export const WithBadge: Story = {
  args: { ...storyRowBadgedMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Simulated outside service')).toBeVisible();
  },
};

export const AtTheEnd: Story = {
  args: { ...storyRowAtTheEndMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByText('No open task cites this story')).toBeNull();
  },
};

export const OffTheLine: Story = {
  args: { ...storyRowOffLineMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Out of the line')).toBeVisible();
    await expect(within(canvasElement).getByText('No surface yet.')).toBeVisible();
  },
};

export const NoCharacter: Story = {
  args: { ...storyRowNoCharacterMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No character in the cast')).toBeVisible();
  },
};

export const LitAndArrived: Story = {
  args: { lit: true, arrived: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('li')).toHaveClass('storytype-story-row--lit');
  },
};

export const InPortuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('Nenhuma task aberta cita esta história')
    ).toBeVisible();
  },
};
