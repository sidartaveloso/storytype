import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { computed, ref, watch } from 'vue';
import { visiblePages } from '../../../utils/page-flip';
import {
  flipBookOnePageMock,
  flipBookTopMock,
  flipBookTopTwoPagesMock,
  flipBookTwoPagesMock,
  flipBookTwoPagesWithCoverMock,
  generateMockData,
} from './FlipBook.mock';
import FlipBook from './FlipBook.vue';

/**
 * FlipBook — one page or two open, and the leaf that turns in 3D when dragged
 * or driven by the buttons.
 *
 * Objective: show a sequence of page images as a book: the caller controls the
 * open page (`page`), and the book turns the leaf to an adjacent page or jumps
 * to a distant one. Dragging or swiping turns the leaf too, and emits `flip`
 * with the first visible page. With two pages open, the first can stand alone
 * as a cover, and a lone cover or last page sits in the centre. With
 * `binding: 'top'` the spine is at the top, as on a notepad or a wall
 * calendar: the pages stack and the leaf turns upwards. The drawing is
 * decorative (`aria-hidden`): the caller provides the text, as the caption and
 * buttons of these stories do.
 */
const meta: Meta<typeof FlipBook> = {
  title: '02 - Molecules/FlipBook',
  component: FlipBook,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A book of page images whose leaf turns in 3D, curling in strips with light and ' +
          'shadow. One page open, two across the spine, or `auto` by the container width; ' +
          'the first page can open alone as a cover. With `binding: top` the spine is at the ' +
          'top and the leaf turns upwards. `page` is controlled by the caller; ' +
          'dragging turns the leaf and emits `flip`. Decorative for screen readers: the ' +
          'caller provides the text.',
      },
    },
  },
  argTypes: {
    openPages: { control: 'select', options: [1, 2, 'auto'] },
    binding: { control: 'select', options: ['side', 'top'] },
  },
  args: { ...generateMockData().props, onFlip: fn() },
  render: args => ({
    components: { FlipBook },
    setup() {
      const page = ref(args.page);
      watch(
        () => args.page,
        next => {
          page.value = next;
        }
      );
      const total = computed(() => args.pages.length);
      const visible = computed(() =>
        visiblePages(page.value, total.value, {
          open: args.openPages === 2 ? 2 : 1,
          cover: args.cover ?? true,
        })
      );
      const first = computed(() => visible.value[0] ?? 0);
      const last = computed(() => visible.value.at(-1) ?? 0);
      const caption = computed(() =>
        visible.value.length === 2
          ? `Pages ${first.value + 1} and ${last.value + 1} of ${total.value}`
          : `Page ${first.value + 1} of ${total.value}`
      );
      const previous = () => {
        if (first.value > 0) page.value = first.value - 1;
      };
      const next = () => {
        if (last.value < total.value - 1) page.value = last.value + 1;
      };
      const flip = (to: number) => {
        page.value = to;
      };
      const width = args.binding === 'top' ? '400px' : args.openPages === 2 ? '672px' : '300px';
      return {
        args,
        page,
        total,
        first,
        last,
        caption,
        width,
        previous,
        next,
        flip,
      };
    },
    template: `
      <div :style="{ maxWidth: width, padding: '8px 8px 8px 24px' }">
        <FlipBook v-bind="args" :page="page" @flip="flip" />
        <p aria-live="polite">{{ caption }}</p>
        <button type="button" :disabled="first === 0" @click="previous">Previous</button>
        <button type="button" :disabled="last === total - 1" @click="next">Next</button>
      </div>`,
  }),
} satisfies Meta<typeof FlipBook>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The book, the pages underneath (from left to right) and whether a leaf is turning. */
const state = (canvasElement: HTMLElement) => {
  const book = canvasElement.querySelector<HTMLElement>('.storytype-flip-book');
  return {
    page: book?.getAttribute('data-page'),
    pages: [...(book?.querySelectorAll('img') ?? [])].map(img => img.getAttribute('src')),
    turning: book?.querySelector('.storytype-flip-book__strip') !== null,
    stage: book?.querySelector<HTMLElement>('.storytype-flip-book__stage')?.style.transform,
  };
};

export const OnePage: Story = {
  name: 'One page',
  args: { ...flipBookOnePageMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toEqual([args.pages[1]]);
        expect(now.page).toBe('1');
        expect(now.turning).toBe(false);
      },
      { timeout: 3_000 }
    );
    await expect(canvas.getByText('Page 2 of 5')).toBeInTheDocument();
    // The change came from outside (the button), not from the user dragging.
    await expect(args.onFlip).not.toHaveBeenCalled();
  },
};

export const TwoPages: Story = {
  name: 'Two pages',
  args: { ...flipBookTwoPagesMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(state(canvasElement).pages).toEqual(args.pages.slice(0, 2));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toEqual(args.pages.slice(2, 4));
        expect(now.page).toBe('2');
        expect(now.turning).toBe(false);
      },
      { timeout: 3_000 }
    );
    await expect(canvas.getByText('Pages 3 and 4 of 6')).toBeInTheDocument();
  },
};

export const TwoPagesWithCover: Story = {
  name: 'Two pages, with cover',
  args: { ...flipBookTwoPagesWithCoverMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // The cover alone, to the right of the spine, pulled to the centre.
    const start = state(canvasElement);
    await expect(start.pages).toEqual([args.pages[0]]);
    await expect(start.stage).not.toBe('translateX(0px)');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toEqual(args.pages.slice(1, 3));
        expect(now.page).toBe('1');
        expect(now.turning).toBe(false);
        expect(now.stage).toBe('translateX(0px)');
      },
      { timeout: 4_000 }
    );
    await expect(canvas.getByText('Pages 2 and 3 of 6')).toBeInTheDocument();
  },
};

/**
 * The spine at the top — a notepad: the sheet turns upwards, around the
 * horizontal spine. Drag it up to turn it, or use the buttons.
 */
export const SpineAtTheTop: Story = {
  name: 'Spine at the top',
  args: { ...flipBookTopMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const book = canvasElement.querySelector('.storytype-flip-book') as HTMLElement;
    // Taller than wide, like the sheet, and the vertical drag is the book's.
    await waitFor(() => expect(book.getBoundingClientRect().height).toBeGreaterThan(0));
    expect(getComputedStyle(book).touchAction).toBe('pan-x');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toEqual([args.pages[1]]);
        expect(now.page).toBe('1');
        expect(now.turning).toBe(false);
      },
      { timeout: 3_000 }
    );
    await expect(canvas.getByText('Page 2 of 5')).toBeInTheDocument();
  },
};

/**
 * The spine at the top, two sheets open — a wall calendar: the sheet turned
 * stays above, the one to come below; the first opens alone as a cover.
 */
export const SpineAtTheTopTwoPages: Story = {
  name: 'Spine at the top, two pages, with cover',
  args: { ...flipBookTopTwoPagesMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(state(canvasElement).pages).toEqual([args.pages[0]]);
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toEqual(args.pages.slice(1, 3));
        expect(now.turning).toBe(false);
      },
      { timeout: 4_000 }
    );
    // The two sheets one above the other: the second starts where the first ends.
    const [upper, lower] = [...canvasElement.querySelectorAll('img')].map(img =>
      img.getBoundingClientRect()
    );
    expect(upper && lower && Math.round(lower.top - upper.bottom)).toBe(0);
    expect(upper && lower && Math.round(lower.left - upper.left)).toBe(0);
    await expect(canvas.getByText('Pages 2 and 3 of 6')).toBeInTheDocument();
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements, the plain
 * back of the turning leaf included.
 */
export const Styles: Story = {
  args: { ...flipBookOnePageMock },
  play: async ({ canvasElement }) => {
    const book = canvasElement.querySelector('.storytype-flip-book') as Element;
    expect(getComputedStyle(book).touchAction).toBe('pan-y');
    expect(getComputedStyle(book).isolation).toBe('isolate');
    const stage = book.querySelector('.storytype-flip-book__stage') as Element;
    expect(getComputedStyle(stage).position).toBe('absolute');
    const page = book.querySelector('.storytype-flip-book__page') as Element;
    expect(getComputedStyle(page).pointerEvents).toBe('none');
    expect(getComputedStyle(page).backfaceVisibility).toBe('hidden');
    // With one page open the back of the leaf is plain: grey, under the light.
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Next' }));
    await waitFor(() => {
      const plain = book.querySelector('.storytype-flip-book__strip--plain');
      expect(plain).not.toBeNull();
      expect(getComputedStyle(plain as Element).backgroundColor).toBe('rgb(221, 221, 221)');
    });
  },
};
