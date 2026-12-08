import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import {
  generateMockData,
  storyChipAheadMock,
  storyChipMarkedMock,
  storyChipMock,
} from './StoryChip.mock';
import StoryChip from './StoryChip.vue';

/**
 * StoryChip — the numbered chip of a story on the rail of its use case.
 *
 * Objective: show where each story is stopped, small enough for several to
 * sit at one station, and lead to the story on click.
 */
const meta: Meta<typeof StoryChip> = {
  title: '01 - Atoms/StoryChip',
  component: StoryChip,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A link with the short id of the story (`HU-TR-01` → `TR-01`). › when `story.ahead`; ' +
          '~ and a dashed border when `marked`. `lit` and `dimmed` follow the character in focus. ' +
          'The title goes to the hover and, whole, to screen readers.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof StoryChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole('link', { name: 'HD-01 Order the lunch' });
    await expect(chip).toHaveAttribute('href', '#HU-HD-01');
  },
};

export const WithPartAhead: Story = { args: { ...storyChipAheadMock } };

export const Marked: Story = { args: { ...storyChipMarkedMock } };

export const LitAndDimmed: Story = {
  parameters: {
    a11y: {
      config: {
        rules: [
          /**
           * The dimmed chip is faded on purpose: while a character is in
           * focus, the chips of the other characters step back. Its text stays
           * in the title and for screen readers.
           */
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
  render: () => ({
    components: { StoryChip },
    setup: () => ({ first: storyChipMock, second: storyChipAheadMock }),
    template: `<div style="display: flex; gap: 4px">
      <StoryChip v-bind="first" lit />
      <StoryChip v-bind="second" dimmed />
    </div>`,
  }),
};
