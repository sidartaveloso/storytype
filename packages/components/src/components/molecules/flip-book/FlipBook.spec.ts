import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import {
  calendarPages,
  cataloguePages,
  generateMockData,
  generateNumberedPages,
  magazinePages,
  menuPages,
  notepadPages,
  pictureBookPages,
} from './FlipBook.mock';
import type { FlipBookProps } from './FlipBook.types';
import FlipBook from './FlipBook.vue';

/** The whole flip, with room for the frames at the start and at the end. */
const FLIP_MS = 1_100;

/*
 * A flip runs on every animation frame (about 70 of them per second of fake
 * time), each one through Vue and jsdom's style parser. Alone, a flip test
 * takes about half a second; under the load of the whole repository's tests
 * in parallel, one took longer than Vitest's 5 s default and failed with no
 * assertion broken. The timing is fake and deterministic: only the budget grows.
 */
const ANIMATION = { timeout: 20_000 };

function mountBook(extra: Partial<FlipBookProps> = {}) {
  const { props } = generateMockData();
  const wrapper = mount(FlipBook, { props: { ...props, ...extra } });
  return { pages: props.pages, wrapper };
}

type Book = ReturnType<typeof mountBook>['wrapper'];

const strips = (wrapper: Book) => wrapper.findAll('.storytype-flip-book__strip');
const pageUnderneath = (wrapper: Book) => wrapper.get('img').attributes('src');
const openPage = (wrapper: Book) => Number(wrapper.attributes('data-page'));

/**
 * Advances time in 50 ms steps and notes each open page, without repeats: the
 * sequence the book went through.
 */
async function sequenceUntil(wrapper: Book, ms: number) {
  const seen = [openPage(wrapper)];
  for (let time = 0; time < ms; time += 50) {
    await vi.advanceTimersByTimeAsync(50);
    const open = openPage(wrapper);
    if (seen.at(-1) !== open) seen.push(open);
  }
  return seen;
}

/**
 * Dispatches a pointer event on the book and waits for the render. Built by
 * hand: `trigger` assigns `button` and `clientX` after creating the event, and
 * jsdom's `PointerEvent` inherits them as read-only.
 */
async function point(wrapper: Book, type: string, init: PointerEventInit) {
  wrapper
    .get('.storytype-flip-book')
    .element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, ...init }));
  await nextTick();
}

/** Drags horizontally, from `from` to `to` (in px on screen), and releases. */
async function drag(wrapper: Book, from: number, ...to: number[]) {
  const pointer = { button: 0, pointerId: 1, clientY: 100 };
  await point(wrapper, 'pointerdown', { ...pointer, clientX: from });
  for (const x of to) {
    await point(wrapper, 'pointermove', { ...pointer, clientX: x });
  }
  const end = to.at(-1) ?? from;
  return {
    release: () => point(wrapper, 'pointerup', { ...pointer, clientX: end }),
  };
}

/** Two pages open in a 600 px container: each page 300 wide. */
async function mountTwo(extra: Partial<FlipBookProps> = {}) {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
  const pages = generateNumberedPages(6, 420, 600);
  const wrapper = mount(FlipBook, {
    props: { pages, page: 0, openPages: 2, cover: false, ...extra },
  });
  await nextTick();
  return { pages, wrapper };
}

/** The pages underneath, from left to right, and where each one starts. */
const underneath = (wrapper: Book, pages: readonly string[]) =>
  wrapper
    .findAll('img')
    .map(img => [pages.indexOf(img.attributes('src') ?? ''), img.element.style.left]);

/** How far the book is shifted to sit in the centre, in px. */
const offset = (wrapper: Book) =>
  Number(
    /translateX\((-?[\d.]+)px\)/.exec(
      wrapper.get<HTMLElement>('.storytype-flip-book__stage').element.style.transform
    )?.[1]
  );

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  // jsdom loads no image: without this, every page would stay "loading" and
  // the leaf would wait for it forever. In a browser the data URLs decode at once.
  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('FlipBook', ANIMATION, () => {
  it('shows the open page, as a decorative drawing for screen readers', () => {
    const { pages, wrapper } = mountBook({ page: 2 });
    expect(pageUnderneath(wrapper)).toBe(pages[2]);
    expect(wrapper.get('img').attributes('alt')).toBe('');
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(openPage(wrapper)).toBe(2);
    expect(strips(wrapper)).toHaveLength(0);
  });

  it('the prop goes to the adjacent page: the leaf turns, both ways, without emitting', async () => {
    const { pages, wrapper } = mountBook();

    await wrapper.setProps({ page: 1 });
    expect(strips(wrapper)).toHaveLength(20);
    expect(strips(wrapper)[0]?.attributes('style')).toContain('matrix3d(');
    await vi.advanceTimersByTimeAsync(50);
    // With the leaf on top, the page underneath is already the next one.
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
    expect(strips(wrapper)).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(strips(wrapper)).toHaveLength(0);
    expect(openPage(wrapper)).toBe(1);

    await wrapper.setProps({ page: 0 });
    expect(strips(wrapper)).toHaveLength(20);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[0]);
    expect(openPage(wrapper)).toBe(0);

    expect(wrapper.emitted('flip')).toBeUndefined();
  });

  it('the prop goes to a distant page: the leaves pass one by one until it, without emitting', async () => {
    const { pages, wrapper } = mountBook();
    await wrapper.setProps({ page: 3 });
    expect(strips(wrapper)).toHaveLength(20);
    // Three leaves in the maximum passage time (1800 ms): 600 ms each.
    expect(await sequenceUntil(wrapper, 1_800 + 300)).toEqual([0, 1, 2, 3]);
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[3]);
    expect(wrapper.emitted('flip')).toBeUndefined();
  });

  it('the passage fits the given time, and with durationMs 0 the book jumps straight there', async () => {
    const { wrapper } = mountBook({ maxPassageMs: 600 });
    await wrapper.setProps({ page: 3 });
    expect(await sequenceUntil(wrapper, 600 + 300)).toEqual([0, 1, 2, 3]);

    const still = mountBook({ durationMs: 0 }).wrapper;
    await still.setProps({ page: 3 });
    expect(strips(still)).toHaveLength(0);
    expect(openPage(still)).toBe(3);
  });

  it('a prop change during the flip waits for the leaf to settle', async () => {
    const { wrapper } = mountBook();
    await wrapper.setProps({ page: 1 });
    await vi.advanceTimersByTimeAsync(300);
    await wrapper.setProps({ page: 2 });
    await vi.advanceTimersByTimeAsync(FLIP_MS - 300);
    expect(openPage(wrapper)).toBe(1);
    // The second flip starts as soon as the first one ends.
    expect(strips(wrapper)).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(openPage(wrapper)).toBe(2);
    expect(strips(wrapper)).toHaveLength(0);
  });

  it('dragging to the left turns forward and emits flip at the end', async () => {
    const { pages, wrapper } = mountBook();
    const dragged = await drag(wrapper, 250, 200, 100);
    expect(strips(wrapper)).toHaveLength(20);
    await dragged.release();
    expect(wrapper.emitted('flip')).toBeUndefined();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(wrapper.emitted('flip')).toEqual([[1]]);
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
    expect(openPage(wrapper)).toBe(1);
  });

  it('dragging to the right turns backward', async () => {
    const { pages, wrapper } = mountBook({ page: 2 });
    const dragged = await drag(wrapper, 50, 150);
    await dragged.release();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(wrapper.emitted('flip')).toEqual([[1]]);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
  });

  it('a short drag brings the leaf back and does not turn', async () => {
    const { pages, wrapper } = mountBook();
    const dragged = await drag(wrapper, 250, 220);
    expect(strips(wrapper)).toHaveLength(20);
    await dragged.release();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[0]);
    expect(openPage(wrapper)).toBe(0);
    expect(wrapper.emitted('flip')).toBeUndefined();
  });

  it('does not turn at the ends, and a vertical drag is scrolling', async () => {
    const first = mountBook({ page: 0 }).wrapper;
    await drag(first, 50, 200);
    expect(strips(first)).toHaveLength(0);

    const last = mountBook({ page: 4 }).wrapper;
    await drag(last, 250, 100);
    expect(strips(last)).toHaveLength(0);

    const vertical = mountBook({ page: 2 }).wrapper;
    await point(vertical, 'pointerdown', { button: 0, clientX: 100, clientY: 0 });
    await point(vertical, 'pointermove', { button: 0, clientX: 90, clientY: 80 });
    expect(strips(vertical)).toHaveLength(0);
  });

  it('unmounting disconnects the ResizeObserver and cancels the scheduled frames', async () => {
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {
          disconnect();
        }
      }
    );
    const { wrapper } = mountBook();
    await wrapper.setProps({ page: 1 });
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    wrapper.unmount();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('without ResizeObserver, measures on window resize and removes the listener on unmount', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const listen = vi.spyOn(window, 'addEventListener');
    const stopListening = vi.spyOn(window, 'removeEventListener');
    const { wrapper } = mountBook();
    const measure = listen.mock.calls.find(([type]) => type === 'resize')?.[1];
    expect(measure).toBeTypeOf('function');
    wrapper.unmount();
    expect(stopListening).toHaveBeenCalledWith('resize', measure);
  });
});

describe('FlipBook on two pages', ANIMATION, () => {
  it('opens the pair side by side, with the spine in the middle', async () => {
    const { pages, wrapper } = await mountTwo();
    expect(underneath(wrapper, pages)).toEqual([
      [0, '0px'],
      [1, '300px'],
    ]);
    expect(wrapper.attributes('data-open-pages')).toBe('2');
    expect(openPage(wrapper)).toBe(0);
    expect(offset(wrapper)).toBe(0);
  });

  it('in auto, opens on two from twoPageMinWidth', async () => {
    const onlyOne = await mountTwo({ openPages: 'auto' });
    expect(onlyOne.wrapper.findAll('img')).toHaveLength(1);
    const two = await mountTwo({
      openPages: 'auto',
      twoPageMinWidth: 600,
    });
    expect(underneath(two.wrapper, two.pages)).toEqual([
      [0, '0px'],
      [1, '300px'],
    ]);
  });

  it('the prop goes to the adjacent pair: the leaf turns across the spine, without emitting', async () => {
    const { pages, wrapper } = await mountTwo();

    await wrapper.setProps({ page: 3 });
    expect(strips(wrapper)).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(50);
    // Under the leaf that leaves is already the right page of the next pair.
    expect(underneath(wrapper, pages)).toEqual([
      [0, '0px'],
      [3, '300px'],
    ]);
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(strips(wrapper)).toHaveLength(0);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([2, 3]);
    expect(openPage(wrapper)).toBe(2);

    await wrapper.setProps({ page: 1 });
    expect(strips(wrapper)).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([0, 1]);
    expect(wrapper.emitted('flip')).toBeUndefined();
  });

  it('the other page of the same pair changes nothing; to a distant one, the leaves pass pair by pair', async () => {
    const { pages, wrapper } = await mountTwo();
    await wrapper.setProps({ page: 1 });
    expect(strips(wrapper)).toHaveLength(0);
    expect(openPage(wrapper)).toBe(0);
    await wrapper.setProps({ page: 5 });
    expect(strips(wrapper)).toHaveLength(20);
    expect(await sequenceUntil(wrapper, 1_800 + 300)).toEqual([0, 2, 4]);
    expect(strips(wrapper)).toHaveLength(0);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([4, 5]);
  });

  it('the cover opens alone on the right, centred, and the book slides as it opens', async () => {
    const { pages, wrapper } = await mountTwo({ cover: true });
    expect(underneath(wrapper, pages)).toEqual([[0, '300px']]);
    expect(offset(wrapper)).toBe(-150);

    await wrapper.setProps({ page: 1 });
    await vi.advanceTimersByTimeAsync(600);
    // Halfway through the flip, the book is on its way to the centre of the open pair.
    expect(offset(wrapper)).toBeGreaterThan(-150);
    expect(offset(wrapper)).toBeLessThan(0);
    await vi.advanceTimersByTimeAsync(FLIP_MS + 1_000);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([1, 2]);
    expect(offset(wrapper)).toBe(0);
  });

  it('the last page, alone on the left, is centred too', async () => {
    const { pages, wrapper } = await mountTwo({ cover: true, page: 5 });
    expect(underneath(wrapper, pages)).toEqual([[5, '0px']]);
    expect(offset(wrapper)).toBe(150);
    expect(openPage(wrapper)).toBe(5);
  });

  it('dragging turns the leaf of the pair and emits the first visible page of the new pair', async () => {
    const { pages, wrapper } = await mountTwo({ cover: true });
    const forward = await drag(wrapper, 550, 450, 300);
    expect(strips(wrapper)).toHaveLength(20);
    await forward.release();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(wrapper.emitted('flip')).toEqual([[1]]);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([1, 2]);

    const backward = await drag(wrapper, 50, 300);
    await backward.release();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(wrapper.emitted('flip')).toEqual([[1], [0]]);
    expect(underneath(wrapper, pages)).toEqual([[0, '300px']]);
  });

  it('with durationMs 0 nothing animates: the pair changes and the book centres at once; a drag follows the pointer', async () => {
    const { pages, wrapper } = await mountTwo({ cover: true, durationMs: 0 });
    expect(offset(wrapper)).toBe(-150);

    await wrapper.setProps({ page: 1 });
    expect(strips(wrapper)).toHaveLength(0);
    expect(underneath(wrapper, pages).map(([page]) => page)).toEqual([1, 2]);
    expect(offset(wrapper)).toBe(0);
    await wrapper.setProps({ page: 0 });
    expect(strips(wrapper)).toHaveLength(0);
    expect(offset(wrapper)).toBe(-150);
    // Nothing was left scheduled for the next frames.
    expect(vi.getTimerCount()).toBe(0);

    // A drag is direct manipulation: the leaf follows the pointer.
    const dragged = await drag(wrapper, 550, 400);
    expect(strips(wrapper)).toHaveLength(20);
    await dragged.release();
    await vi.advanceTimersByTimeAsync(50);
    expect(strips(wrapper)).toHaveLength(0);
    expect(wrapper.emitted('flip')).toEqual([[1]]);
    expect(offset(wrapper)).toBe(0);
  });

  it('on one page, with durationMs 0, the adjacent one also changes without turning', async () => {
    const { pages, wrapper } = mountBook({ durationMs: 0 });
    await wrapper.setProps({ page: 1 });
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('FlipBook with the spine at the top', ANIMATION, () => {
  const TRANSPOSED = 'matrix(0, 1, 1, 0, 0, 0)';

  /** Drags vertically, from `from` to `to` (in px on screen), and releases. */
  async function dragVertically(wrapper: Book, from: number, to: number, dx = 0) {
    const pointer = { button: 0, pointerId: 1 };
    await point(wrapper, 'pointerdown', { ...pointer, clientX: 100, clientY: from });
    await point(wrapper, 'pointermove', { ...pointer, clientX: 100 + dx, clientY: to });
    return {
      release: () => point(wrapper, 'pointerup', { ...pointer, clientX: 100 + dx, clientY: to }),
    };
  }

  /** The page images' natural size, as the browser would report it once loaded. */
  function loadImagesAs(width: number, height: number, wrapper: Book) {
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(width);
    vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(height);
    for (const img of wrapper.findAll('img')) img.element.dispatchEvent(new Event('load'));
    return nextTick();
  }

  it('lays the pages upright, reflected twice: by the stage and by themselves', async () => {
    // The screen is 300 wide and 400 high; in flip space, 400 wide and 300 high.
    const { wrapper } = mountBook({ binding: 'top' });
    await nextTick();
    expect(wrapper.classes()).toContain('storytype-flip-book--top');
    const stage = wrapper.get<HTMLElement>('.storytype-flip-book__stage').element.style;
    expect(stage.transform).toBe(`${TRANSPOSED} translateX(0px)`);
    expect(stage.transformOrigin).toBe('0 0');
    const page = wrapper.get<HTMLImageElement>('img').element.style;
    expect([page.width, page.height]).toEqual(['300px', '400px']);
    expect(page.transform).toBe(TRANSPOSED);
  });

  it('the book is as tall as the pages stacked: the aspect ratio swaps', async () => {
    const top = mountBook({ binding: 'top', openPages: 2, cover: false }).wrapper;
    await loadImagesAs(400, 300, top);
    expect(top.attributes('style')).toContain('aspect-ratio: 400 / 600');
    const side = mountBook({ openPages: 2, cover: false }).wrapper;
    await loadImagesAs(400, 300, side);
    expect(side.attributes('style')).toContain('aspect-ratio: 800 / 300');
  });

  it('in auto, it opens one page, however tall the screen', () => {
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(2_000);
    const { wrapper } = mountBook({ binding: 'top' });
    expect(wrapper.attributes('data-open-pages')).toBe('1');
  });

  it('dragging up turns to the next page and says so', async () => {
    const { pages, wrapper } = mountBook({ binding: 'top' });
    const drag = await dragVertically(wrapper, 350, 150);
    expect(strips(wrapper)).toHaveLength(20);
    await drag.release();
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(strips(wrapper)).toHaveLength(0);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
    expect(wrapper.emitted('flip')).toEqual([[1]]);
  });

  it('a horizontal drag does not turn the leaf: it is the page scrolling', async () => {
    const { wrapper } = mountBook({ binding: 'top' });
    const drag = await dragVertically(wrapper, 200, 190, -150);
    expect(strips(wrapper)).toHaveLength(0);
    await drag.release();
    expect(wrapper.emitted('flip')).toBeUndefined();
  });

  it('each strip of the leaf carries its piece of the page in a reflected child', async () => {
    const { pages, wrapper } = mountBook({ binding: 'top' });
    await wrapper.setProps({ page: 1 });
    const front = wrapper.findAll<HTMLElement>('.storytype-flip-book__strip-image');
    expect(front).toHaveLength(10);
    const first = front[0]?.element.style;
    expect(first?.backgroundImage).toContain(encodeURIComponent('<svg').slice(0, 8));
    expect(first?.backgroundPosition).toBe('0px 0%');
    expect(first?.transform).toBe(TRANSPOSED);
    // The strip itself has no image: only the child, under the light.
    const strip = wrapper.get<HTMLElement>('.storytype-flip-book__strip').element.style;
    expect(strip.backgroundImage).toBe('');
    await vi.advanceTimersByTimeAsync(FLIP_MS);
    expect(pageUnderneath(wrapper)).toBe(pages[1]);
  });

  it('the side-bound book has no reflection anywhere', () => {
    const { wrapper } = mountBook();
    expect(wrapper.classes()).not.toContain('storytype-flip-book--top');
    expect(wrapper.get<HTMLElement>('.storytype-flip-book__stage').element.style.transform).toBe(
      'translateX(0px)'
    );
    expect(wrapper.get<HTMLImageElement>('img').element.style.transform).toBe('');
  });
});

describe('the sample publications', () => {
  /** The width and height an SVG data URL declares. */
  const sizeOf = (url: string) => {
    const svg = decodeURIComponent(url.replace(/^data:image\/svg\+xml,/, ''));
    const [, width, height] = /<svg[^>]* width="(\d+)" height="(\d+)"/.exec(svg) ?? [];
    return `${width}x${height}`;
  };

  it.each([
    ['picture book', pictureBookPages(), 8, '300x400'],
    ['magazine', magazinePages(), 6, '420x560'],
    ['catalogue', cataloguePages(), 4, '420x560'],
    ['menu', menuPages(), 4, '360x520'],
    ['wall calendar', calendarPages(), 9, '480x320'],
    ['notepad', notepadPages(), 4, '320x420'],
  ] as const)('%s: %i SVG pages, all of one size', (_, pages, count, size) => {
    expect(pages).toHaveLength(count);
    for (const url of pages) {
      expect(url.startsWith('data:image/svg+xml,')).toBe(true);
      expect(sizeOf(url)).toBe(size);
    }
  });

  it('the calendar lays each month on the right weekdays: 1 January 2027 is a Friday', () => {
    const january = decodeURIComponent(calendarPages()[2] ?? '');
    expect(january).toContain('January 2027');
    // Seven columns from x = 24 in 432 px: Friday is the fifth, ending at 24 + 5 × 61.7 − 8.
    expect(january).toMatch(/<text x="324\.[0-9]+" y="104"[^>]*>1<\/text>/);
  });
});
