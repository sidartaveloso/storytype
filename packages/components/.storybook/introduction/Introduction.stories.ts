import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, within } from 'storybook/test';
import IntroductionPage from './IntroductionPage.vue';
import { CATALOG } from './showcase';

/**
 * The introduction page, as a story, for `Introduction.mdx` to embed. Hidden
 * from the sidebar (`!dev`): the docs entry "Introduction" is the way in.
 */
const meta: Meta<typeof IntroductionPage> = {
  title: 'Introduction/Page',
  component: IntroductionPage,
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof IntroductionPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Page: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Every component of the library has its card (and its row in the table), found by its link.
    for (const entry of CATALOG) {
      expect(canvas.getAllByRole('link', { name: entry.name }).length).toBeGreaterThan(0);
    }
    expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent("Don't rebuild it.");
  },
};
