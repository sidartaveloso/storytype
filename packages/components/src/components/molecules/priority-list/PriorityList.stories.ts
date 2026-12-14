import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { generateMockData, priorityListMock } from './PriorityList.mock';
import PriorityList from './PriorityList.vue';

/**
 * PriorityList — the priority order of the use case view.
 *
 * Objective: say what to work on first, why, and how many of its stories
 * still have no task, with links straight to the use cases.
 */
const meta: Meta<typeof PriorityList> = {
  title: '02 - Molecules/PriorityList',
  component: PriorityList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An ordered list: links to the use cases (`Scenario: Use case`, to `#scenario-useCase`), ' +
          'the reason, and in muted text the stories of the priority and those with no open task ' +
          '(`lacksTask`). Emits `go` with the anchor (the link still navigates). Slot `before`.',
      },
    },
  },
  args: { ...generateMockData().props, onGo: fn() },
} satisfies Meta<typeof PriorityList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Lunch at the counter: The tab' });
    await expect(link).toHaveAttribute('href', '#lunch-tab');
    // Keep the frame of the test where it is: the link itself still navigates in a page.
    canvasElement.addEventListener('click', event => event.preventDefault(), { once: true });
    await userEvent.click(link);
    await expect(args.onGo).toHaveBeenCalledWith('lunch-tab');
  },
};

export const WithSomethingBefore: Story = {
  render: args => ({
    components: { PriorityList },
    setup: () => ({ args }),
    template: `<PriorityList v-bind="args">
      <template #before><p style="margin: 4px 0 6px">Start with the first block: 4 stories have no task.</p></template>
    </PriorityList>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/Start with the first block/)).toBeInTheDocument();
  },
};

export const InPortuguese: Story = {
  args: { ...priorityListMock, labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText(/sem task aberta/)).toHaveLength(2);
  },
};
