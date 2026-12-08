import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import StoryChip from '../../atoms/story-chip/StoryChip.vue';
import { generateMockData, storyCardMock, storyCardWithTaskMock } from './StoryCard.mock';
import type { StoryCardAnchor } from './StoryCard.types';
import StoryCard from './StoryCard.vue';

/**
 * StoryCard — the floating card of a story over its chip.
 *
 * Objective: tell, without leaving the rail, where a story is, why, what is
 * next and whether a task is taking it there.
 */
const meta: Meta<typeof StoryCard> = {
  title: '02 - Molecules/StoryCard',
  component: StoryCard,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A fixed tooltip (`role="tooltip"`) placed by `anchor` (the box of the chip): below it when it ' +
          'fits, above otherwise, centred and kept 8px inside the viewport. `anchor: null` hides it. ' +
          'It emits `enter` and `leave` so the consumer keeps it open while the pointer is over it, and ' +
          '`go` when the link to the story is followed.',
      },
    },
  },
  args: { ...generateMockData().props, onEnter: fn(), onLeave: fn(), onGo: fn() },
} satisfies Meta<typeof StoryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const card = within(canvasElement).getByRole('tooltip');
    await expect(card).toHaveTextContent('Station 5: In use, with part at the next one');
    const go = within(card).getByRole('link', { name: 'Go to the story' });
    go.addEventListener('click', event => event.preventDefault(), { once: true });
    await userEvent.click(go);
    await expect(args.onGo).toHaveBeenCalled();
  },
};

export const WithPendingTask: Story = { args: { ...storyCardWithTaskMock } };

export const InPortuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('tooltip')).toHaveTextContent(
      'Ir para a história'
    );
  },
};

/** Hover the chip: the card opens by it; leave both and it closes. */
export const OverAChip: Story = {
  render: args => ({
    components: { StoryCard, StoryChip },
    setup: () => {
      const anchor = ref<StoryCardAnchor | null>(null);
      const open = (event: Event) => {
        anchor.value = (event.currentTarget as HTMLElement).getBoundingClientRect();
      };
      return { args, anchor, open, story: storyCardMock.story };
    },
    template: `<div style="padding: 40px 120px">
      <StoryChip :story="story" aria-describedby="storytype-story-card" @mouseenter="open" />
      <StoryCard v-bind="args" :anchor="anchor" @leave="anchor = null" />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('tooltip', { hidden: true })).not.toBeVisible();
    await userEvent.hover(canvas.getByRole('link', { name: /HD-02/ }));
    await waitFor(() => expect(canvas.getByRole('tooltip')).toBeVisible());
  },
};
