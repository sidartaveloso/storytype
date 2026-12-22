import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import {
  generateMockData,
  storyGuideNoTaskMock,
  storyGuidePtBrMock,
  storyGuideSimpleMock,
} from './StoryGuide.mock';
import StoryGuide from './StoryGuide.vue';

/**
 * StoryGuide — the guide of the story in focus, as answers.
 *
 * Objective: let the reader understand one story without opening another
 * screen: where it is, how it reaches who uses it, what is missing and which
 * tasks cite it.
 */
const meta: Meta<typeof StoryGuide> = {
  title: '02 - Molecules/StoryGuide',
  component: StoryGuide,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Goes inside the guide of a reader. Reads the station, the stage of each surface, the ' +
          'tasks and the characters from `data`. `simpleReading` opens with `plainWords`. The ' +
          '`scene` slot replaces the picture of the story.',
      },
    },
  },
  decorators: [() => ({ template: '<div style="max-width: 380px"><story /></div>' })],
  args: { ...generateMockData().props },
} satisfies Meta<typeof StoryGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Where it is' })).toBeVisible();
    await expect(canvas.getByText('Proven on the surface')).toBeVisible();
  },
};

export const InPlainWords: Story = {
  args: { ...storyGuideSimpleMock },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('The customer eats now and pays at the end of the month.')
    ).toBeVisible();
  },
};

export const NoTask: Story = {
  args: { ...storyGuideNoTaskMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No task cites this story.')).toBeVisible();
  },
};

export const InPortuguese: Story = {
  args: { ...storyGuidePtBrMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { name: 'O que falta' })).toBeVisible();
  },
};
