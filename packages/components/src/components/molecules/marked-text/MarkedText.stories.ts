import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import { generateMockData, markedTextPlainMock, markedTextPtBrMock } from './MarkedText.mock';
import MarkedText from './MarkedText.vue';

/**
 * MarkedText — the text of a story with what each stretch names.
 *
 * Objective: let the reader tell, inside the sentence, who acts, through
 * which surface, with which technology and which system.
 */
const meta: Meta<typeof MarkedText> = {
  title: '02 - Molecules/MarkedText',
  component: MarkedText,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Draws `segments` in order. A segment with `mark` gets the look of its kind (actor, ' +
          'surface, system, technology, term) and the name of the kind on hover. The kinds differ ' +
          'by the line under them as well as by the colour, so they survive a black and white print.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof MarkedText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('regular')).toHaveAttribute('title', 'actor');
  },
};

export const Plain: Story = {
  args: { ...markedTextPlainMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[data-mark]')).toHaveLength(0);
  },
};

export const InPortuguese: Story = {
  args: { ...markedTextPtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Agora Diner')).toHaveAttribute(
      'title',
      'sistema'
    );
  },
};
