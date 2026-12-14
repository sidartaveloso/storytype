import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { computed, ref } from 'vue';
import { READER_SAMPLE_ITEMS } from '../reader-navigation/ReaderNavigation.mock';
import {
  generateMockData,
  readerGuideClosableMock,
  readerGuideDetailMock,
  readerGuidePortugueseMock,
} from './ReaderGuide.mock';
import ReaderGuide from './ReaderGuide.vue';

/**
 * ReaderGuide — the explanation of the item in focus.
 *
 * Objective: the right column of a reading screen. It explains, in plain
 * words, the item being read; the arrows walk the items one by one. Its body
 * scrolls on its own while the bar and the notice stay put, and a detail
 * opened from the text (a term, a party) takes its place with a way back.
 */
const meta: Meta<typeof ReaderGuide> = {
  title: '02 - Molecules/ReaderGuide',
  component: ReaderGuide,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Previous and next with the position, an eyebrow, the title of the item, the explanation ' +
          '(default slot) and the notice (`footer` slot). `detailOpen` shows the way back; ' +
          '`closable` the close button. Emits `previous`, `next`, `back` and `close`.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    onPrevious: fn(),
    onNext: fn(),
    onBack: fn(),
    onClose: fn(),
  },
  render: args => ({
    components: { ReaderGuide },
    setup: () => ({ args }),
    template: `
      <div style="max-width: 380px; height: 420px">
        <ReaderGuide v-bind="args">
          <p style="margin: 0 0 12px">You pay the studio every month, within 30 days of approving each delivery.</p>
          <p style="margin: 0">Late payments add 1% a month.</p>
          <template #footer>This explanation helps the reading. What counts is the text of the clause.</template>
        </ReaderGuide>
      </div>`,
  }),
} satisfies Meta<typeof ReaderGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'How and when you pay' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(args.onNext).toHaveBeenCalled();
    // Short, the body does not scroll and stays out of the tab order.
    await expect(canvasElement.querySelector('.storytype-reader-guide__body')).not.toHaveAttribute(
      'tabindex'
    );
  },
};

export const WithADetailOpen: Story = {
  args: { ...readerGuideDetailMock },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      within(canvasElement).getByRole('button', { name: 'Back to the summary' })
    );
    await expect(args.onBack).toHaveBeenCalled();
  },
};

export const AsASheet: Story = { args: { ...readerGuideClosableMock } };

export const SinglePanelInPortuguese: Story = {
  name: 'Single panel (pt-BR)',
  args: { ...readerGuidePortugueseMock },
};

/** Walks the sample items with its own arrows. */
export const WalkingTheItems: Story = {
  render: () => ({
    components: { ReaderGuide },
    setup() {
      const index = ref(0);
      const item = computed(() => READER_SAMPLE_ITEMS[index.value]);
      return { index, item, total: READER_SAMPLE_ITEMS.length };
    },
    template: `
      <div style="max-width: 380px; height: 320px">
        <ReaderGuide :item="item" :index="index" :total="total" eyebrow="In plain words"
          @previous="index--" @next="index++">
          <p style="margin: 0">{{ item.subtitle }}</p>
        </ReaderGuide>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(canvas.getByRole('heading', { name: 'Who owns what is made' })).toBeVisible();
    await expect(canvas.getByText('3 of 5')).toBeVisible();
  },
};

/**
 * A long explanation in a short guide: the body scrolls, so it takes the focus
 * and the arrow keys scroll it (a short one stays out of the tab order).
 */
export const LongExplanationScrolls: Story = {
  render: args => ({
    components: { ReaderGuide },
    setup: () => ({ args }),
    template: `
      <div style="max-width: 380px; height: 260px">
        <ReaderGuide v-bind="args">
          <p v-for="n in 6" :key="n" style="margin: 0 0 12px">
            Part {{ n }}: you pay the studio within 30 days of approving each delivery; late payments add 1% a month.
          </p>
        </ReaderGuide>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const body = canvasElement.querySelector<HTMLElement>('.storytype-reader-guide__body');
    await expect(body).not.toBeNull();
    await expect(body?.scrollHeight).toBeGreaterThan(body?.clientHeight ?? 0);
    await waitFor(() => expect(body).toHaveAttribute('tabindex', '0'));
  },
};
