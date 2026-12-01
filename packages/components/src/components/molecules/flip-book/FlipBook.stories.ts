import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { responsive } from '../../../../.storybook/responsive';
import { visiblePages } from '../../../utils/page-flip';
import {
  flipBookCalendarMock,
  flipBookCatalogueMock,
  flipBookMagazineMock,
  flipBookMenuMock,
  flipBookNotepadMock,
  flipBookOnePageMock,
  flipBookPictureBookMock,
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
  render: (args, context) => ({
    components: { FlipBook },
    setup() {
      const page = ref(args.page);
      watch(
        () => args.page,
        next => {
          page.value = next;
        }
      );
      // How many pages the book opens: the prop, or, in auto, what the book says.
      const shell = ref<HTMLElement>();
      const measured = ref<1 | 2>(1);
      let observer: MutationObserver | undefined;
      onMounted(() => {
        const book = shell.value?.querySelector('.storytype-flip-book');
        const read = () => {
          measured.value = book?.getAttribute('data-open-pages') === '2' ? 2 : 1;
        };
        read();
        if (book) {
          observer = new MutationObserver(read);
          observer.observe(book, { attributes: true, attributeFilter: ['data-open-pages'] });
        }
      });
      onBeforeUnmount(() => observer?.disconnect());
      const open = computed(() =>
        args.openPages === 2 || args.openPages === 1 ? args.openPages : measured.value
      );
      const total = computed(() => args.pages.length);
      const visible = computed(() =>
        visiblePages(page.value, total.value, { open: open.value, cover: args.cover ?? true })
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
      const width =
        (context.parameters.bookWidth as string | undefined) ??
        (args.binding === 'top' ? '400px' : args.openPages === 2 ? '672px' : '300px');
      return {
        args,
        shell,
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
      <div ref="shell" :style="{ maxWidth: width, padding: '8px 8px 8px 24px' }">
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
 * Beside other content — a lone cover sits in the centre, so the stage is pulled
 * past the book. What is beside the book (a sidebar) keeps the pointer: it is
 * clicked and shows its own cursor. The pages are still the book's, to drag.
 */
export const BesideOtherContent: Story = {
  name: 'Beside other content',
  args: { ...flipBookTwoPagesWithCoverMock },
  render: args => ({
    components: { FlipBook },
    setup() {
      const clicks = ref(0);
      return { args, clicks };
    },
    template: `
      <div style="display: flex; gap: 8px; align-items: flex-start; padding: 8px">
        <div style="flex: 0 0 80px">
          <button type="button" style="width: 100%; height: 120px" @click="clicks++">
            Beside the book
          </button>
          <p aria-live="polite">Clicked {{ clicks }} times</p>
        </div>
        <div style="flex: 0 0 672px"><FlipBook v-bind="args" /></div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const beside = canvas.getByRole('button', { name: 'Beside the book' });
    // The lone cover in the centre, its image laid out: the stage is pulled to
    // the left of the book.
    const book = canvasElement.querySelector('.storytype-flip-book') as HTMLElement;
    await waitFor(() => {
      expect(state(canvasElement).stage).not.toBe('translateX(0px)');
      expect(book.getBoundingClientRect().height).toBeGreaterThan(0);
    });
    const box = beside.getBoundingClientRect();
    const hit = document.elementFromPoint(box.right - 10, box.top + box.height / 2);
    // The point of the button is the button's, with its own cursor, not the book's.
    await expect(hit?.closest('button')).toBe(beside);
    await expect(getComputedStyle(hit as Element).cursor).not.toBe('grab');
    // The cover is still the book's: a drag on it reaches the book.
    const cover = canvasElement.querySelector('.storytype-flip-book__page');
    const page = (cover as Element).getBoundingClientRect();
    const onPage = document.elementFromPoint(
      page.left + page.width / 2,
      page.top + page.height / 2
    );
    await expect(onPage?.closest('.storytype-flip-book')).not.toBeNull();
    // Dragged to the left, the cover turns; once the leaf lands, the open pair
    // sits inside the book again (centred), not over what is beside it.
    const at = (type: string, x: number) =>
      book.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          button: 0,
          clientX: x,
          clientY: page.top + page.height / 2,
          bubbles: true,
        })
      );
    // Let go halfway: the leaf finishes the turn on its own, as with a hand.
    const release = page.right - 10 - page.width * 0.6;
    at('pointerdown', page.right - 10);
    for (let x = page.right - 10; x >= release; x -= 15) at('pointermove', x);
    at('pointerup', release);
    await waitFor(
      () => {
        const now = state(canvasElement);
        expect(now.pages).toHaveLength(2);
        expect(now.turning).toBe(false);
        expect(now.stage).toBe('translateX(0px)');
      },
      { timeout: 4_000 }
    );
    const bookBox = book.getBoundingClientRect();
    for (const open of canvasElement.querySelectorAll('.storytype-flip-book__page')) {
      await expect(open.getBoundingClientRect().left).toBeGreaterThanOrEqual(bookBox.left - 1);
    }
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

/*
 * Use cases — the same component for any publication made of pages. The
 * content is invented: no brand, place or person in it exists.
 */

/**
 * Use case: a picture book. In `auto`, one page on a narrow screen and two
 * across the spine from 640 px, the cover alone on the right.
 */
export const PictureBook: Story = {
  name: 'Use case: picture book',
  args: { ...flipBookPictureBookMock },
  parameters: { bookWidth: '720px' },
};

/** Use case: a magazine. The cover alone, then the spreads, and an advert on the back. */
export const Magazine: Story = {
  name: 'Use case: magazine',
  args: { ...flipBookMagazineMock },
  parameters: { bookWidth: '760px' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        expect(state(canvasElement).turning).toBe(false);
        expect(canvas.getByText('Pages 2 and 3 of 6')).toBeInTheDocument();
      },
      { timeout: 4_000 }
    );
  },
};

/** Use case: a product catalogue, two products to a page. */
export const ProductCatalogue: Story = {
  name: 'Use case: product catalogue',
  args: { ...flipBookCatalogueMock },
  parameters: { bookWidth: '760px' },
};

/** Use case: a café menu, one page at a time, with a softer gloss. */
export const CafeMenu: Story = {
  name: 'Use case: café menu',
  args: { ...flipBookMenuMock },
  parameters: { bookWidth: '360px' },
};

/**
 * Use case: a wall calendar, with the spine at the top. Each month is a
 * picture above and its days below; the leaf turns upwards.
 */
export const WallCalendar: Story = {
  name: 'Use case: wall calendar (spine at the top)',
  args: { ...flipBookCalendarMock },
  parameters: { bookWidth: '480px' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await waitFor(
      () => {
        expect(state(canvasElement).turning).toBe(false);
        expect(canvas.getByText('Pages 2 and 3 of 9')).toBeInTheDocument();
      },
      { timeout: 4_000 }
    );
  },
};

/** Use case: a field notepad, with the spine at the top, one sheet at a time. */
export const Notepad: Story = {
  name: 'Use case: field notepad (spine at the top)',
  args: { ...flipBookNotepadMock },
  parameters: { bookWidth: '320px' },
};

const MODELS = [
  {
    title: 'Side spine, one page',
    note: 'A menu, a phone screen, a slide deck.',
    props: { ...flipBookMenuMock },
  },
  {
    title: 'Side spine, two pages, cover',
    note: 'Magazines, books and catalogues.',
    props: { ...flipBookMagazineMock },
  },
  {
    title: 'Spine at the top',
    note: 'Calendars and notepads: the leaf turns upwards.',
    props: { ...flipBookCalendarMock },
  },
] as const;

/**
 * The models side by side: the spine on the side with one page or two, and
 * the spine at the top. One button turns every book; each one can be dragged.
 */
export const Models: Story = {
  render: () => ({
    components: { FlipBook },
    setup() {
      const pages = ref(MODELS.map(() => 0));
      const step = (direction: 1 | -1) => {
        pages.value = MODELS.map((model, i) => {
          const current = pages.value[i] ?? 0;
          const open = model.props.openPages === 2 ? 2 : 1;
          const visible = visiblePages(current, model.props.pages.length, {
            open,
            cover: model.props.cover ?? true,
          });
          const edge = direction === 1 ? (visible.at(-1) ?? current) : (visible[0] ?? current);
          return Math.min(model.props.pages.length - 1, Math.max(0, edge + direction));
        });
      };
      return { models: MODELS, pages, step };
    },
    template: `
      <div style="padding: 8px 8px 8px 24px">
        <div style="display: grid; grid-template-columns: 1fr 2fr 1.4fr; gap: 28px; align-items: start">
          <figure v-for="(model, i) in models" :key="model.title" style="margin: 0">
            <FlipBook v-bind="model.props" :page="pages[i]" @flip="to => (pages[i] = to)" />
            <figcaption style="margin-top: 10px; font: 600 13px/1.4 system-ui, sans-serif; color: #111827">
              {{ model.title }}
              <span style="display: block; font-weight: 400; color: #4b5468">{{ model.note }}</span>
            </figcaption>
          </figure>
        </div>
        <p style="display: flex; gap: 8px">
          <button type="button" @click="step(-1)">Previous in every book</button>
          <button type="button" @click="step(1)">Next in every book</button>
        </p>
      </div>`,
  }),
};

const responsiveBook = responsive((args, context) => {
  const render = meta.render;
  if (render === undefined) throw new Error('The FlipBook stories need their render.');
  return render(args as never, context as never);
});

/**
 * Responsive — the picture book at a phone, a tablet and a desktop width: one
 * page on the phone, two across the spine from 640 px (§9.6 of the standard).
 */
export const Responsive: Story = {
  ...responsiveBook,
  args: { ...flipBookPictureBookMock },
  parameters: { ...responsiveBook.parameters, bookWidth: '100%' },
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
