import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import { generateMockData, tagVariantsMock } from './Tag.mock';
import Tag from './Tag.vue';

/**
 * Tag — a small pill that names something about an item.
 *
 * Objective: in the use case view, the station a story is at, the badges it
 * carries, the priority of a use case and the characters of a story.
 */
const meta: Meta<typeof Tag> = {
  title: '01 - Atoms/Tag',
  component: Tag,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A pill with five looks: `outline` (where), `dashed` (a badge), `soft` (priority), ' +
          '`muted` (no priority) and `plain` (a name). `hint` goes to the title, on hover.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['outline', 'dashed', 'soft', 'muted', 'plain'] },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('5. In use')).toBeVisible();
  },
};

export const AllVariants: Story = {
  render: () => ({
    components: { Tag },
    setup: () => ({ variants: tagVariantsMock }),
    template: `<div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: baseline">
      <Tag v-for="item in variants" :key="item.label" v-bind="item" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Priority 1')).toHaveAttribute(
      'title',
      'It is what the first week needs.'
    );
  },
};
