import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import {
  generateMockData,
  READER_SAMPLE_ITEMS,
  readerNavigationPortugueseMock,
} from './ReaderNavigation.mock';
import ReaderNavigation from './ReaderNavigation.vue';

/**
 * ReaderNavigation — the items of a reader, in order.
 *
 * Objective: the left column of a reading screen. Each item has a number, a
 * title written for the reader and a second line (the formal name, a date).
 * The item in focus stands out and stays in view inside the list as the
 * reading moves; a click takes the reader to the item.
 */
const meta: Meta<typeof ReaderNavigation> = {
  title: '02 - Molecules/ReaderNavigation',
  component: ReaderNavigation,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The list of a reader: number, title, subtitle; `current` marks the item in focus ' +
          '(`aria-current="location"`). Emits `select`. The `before`, `item` and `after` slots ' +
          'add blocks around the list or redraw an item.',
      },
    },
  },
  args: { ...generateMockData().props, onSelect: fn() },
} satisfies Meta<typeof ReaderNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { current: 'location' })).toHaveTextContent(
      'How and when you pay'
    );
    await userEvent.click(canvas.getByRole('button', { name: /Who owns what is made/ }));
    await expect(args.onSelect).toHaveBeenCalledWith('ownership');
  },
};

export const WithoutNumbersInPortuguese: Story = {
  name: 'Without numbers (pt-BR)',
  args: { ...readerNavigationPortugueseMock },
};

/** Follows its own clicks, as inside a reader. */
export const FollowingTheFocus: Story = {
  render: () => ({
    components: { ReaderNavigation },
    setup: () => ({ items: READER_SAMPLE_ITEMS, current: ref('scope') }),
    template: `
      <div style="max-width: 320px">
        <ReaderNavigation :items="items" :current="current" heading="Clauses" @select="current = $event" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /How it ends/ }));
    await expect(canvas.getByRole('button', { current: 'location' })).toHaveTextContent(
      'How it ends'
    );
  },
};

/** A long list in a box that scrolls: the item in focus is brought into view. */
export const LongListKeepsTheFocusInView: Story = {
  render: () => ({
    components: { ReaderNavigation },
    setup: () => ({
      items: Array.from({ length: 30 }, (_, i) => ({ id: `s${i + 1}`, title: `Section ${i + 1}` })),
      current: ref('s1'),
    }),
    template: `
      <div style="display: grid; gap: 8px; max-width: 320px">
        <button type="button" @click="current = 's28'">Go to section 28</button>
        <div data-testid="box" style="height: 240px; overflow-y: auto; border: 1px solid #e3e6ef">
          <ReaderNavigation :items="items" :current="current" />
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Go to section 28' }));
    const box = canvas.getByTestId('box');
    await waitFor(() => expect(box.scrollTop).toBeGreaterThan(0));
  },
};
