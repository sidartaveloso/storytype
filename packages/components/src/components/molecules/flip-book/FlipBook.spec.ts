import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { generateMockData, generateNumberedPages } from './FlipBook.mock';
import type { FlipBookProps } from './FlipBook.types';
import FlipBook from './FlipBook.vue';

/** The whole flip, with room for the frames at the start and at the end. */
const FLIP_MS = 1_100;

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

describe('FlipBook', () => {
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

describe('FlipBook on two pages', () => {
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
