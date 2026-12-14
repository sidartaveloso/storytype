import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { IMAGE_ITEMS_MOCK } from './ThumbnailStrip.mock';
import { THUMBNAIL_DRAG_TYPE } from './ThumbnailStrip.types';
import ThumbnailStrip from './ThumbnailStrip.vue';

function mountStrip(props: Record<string, unknown> = {}) {
  return mount(ThumbnailStrip, {
    props: { items: IMAGE_ITEMS_MOCK, modelValue: 1, reorderable: true, ...props },
  });
}

const tabs = (w: ReturnType<typeof mountStrip>) => w.findAll('[role="tab"]');

/** jsdom has no DataTransfer: a double with the same surface the molecule uses. */
function transfer(types: string[] = []) {
  const data = new Map<string, string>();
  return {
    get types() {
      return [...types, ...data.keys()];
    },
    setData: (type: string, value: string) => void data.set(type, value),
    getData: (type: string) => data.get(type) ?? '',
    effectAllowed: 'none',
    dropEffect: 'none',
  };
}

describe('ThumbnailStrip — reorder', () => {
  it('is only draggable when reorderable', () => {
    expect(tabs(mountStrip())[0]?.attributes('draggable')).toBe('true');
    expect(tabs(mountStrip({ reorderable: false }))[0]?.attributes('draggable')).toBeUndefined();
  });

  it('dragging thumbnail 0 over 2 asks for reorder(0, 2)', async () => {
    const w = mountStrip();
    const dt = transfer();
    await tabs(w)[0]?.trigger('dragstart', { dataTransfer: dt });
    await tabs(w)[2]?.trigger('dragover', { dataTransfer: dt });
    await tabs(w)[2]?.trigger('drop', { dataTransfer: dt });

    expect(w.emitted('reorder')).toEqual([[0, 2]]);
  });

  it('marks the target while dragging and clears it at the end', async () => {
    const w = mountStrip();
    const dt = transfer();
    await tabs(w)[0]?.trigger('dragstart', { dataTransfer: dt });
    await tabs(w)[3]?.trigger('dragover', { dataTransfer: dt });
    expect(tabs(w)[3]?.classes()).toContain('storytype-thumbnail-strip__item--target');

    await tabs(w)[0]?.trigger('dragend');
    expect(w.findAll('.storytype-thumbnail-strip__item--target')).toHaveLength(0);
  });

  it('a file coming from outside is not a reorder: the strip ignores it and lets it bubble', async () => {
    const w = mountStrip();
    const dt = transfer(['Files']);
    await tabs(w)[2]?.trigger('dragover', { dataTransfer: dt });
    await tabs(w)[2]?.trigger('drop', { dataTransfer: dt });
    expect(w.emitted('reorder')).toBeUndefined();
  });

  it('dropping it on itself asks for nothing', async () => {
    const w = mountStrip();
    const dt = transfer();
    await tabs(w)[1]?.trigger('dragstart', { dataTransfer: dt });
    await tabs(w)[1]?.trigger('drop', { dataTransfer: dt });
    expect(w.emitted('reorder')).toBeUndefined();
  });

  it('Alt + arrow moves the focused tab, without changing the selection on its own', async () => {
    const w = mountStrip();
    const track = w.find('[role="tablist"]');
    await track.trigger('keydown', { key: 'ArrowRight', altKey: true });
    await track.trigger('keydown', { key: 'ArrowLeft', altKey: true });

    expect(w.emitted('reorder')).toEqual([
      [1, 2],
      [1, 0],
    ]);
    expect(w.emitted('update:modelValue')).toBeUndefined();
  });

  it('Alt + arrow at the end does not leave the strip', async () => {
    const w = mountStrip({ modelValue: 0 });
    await w.find('[role="tablist"]').trigger('keydown', { key: 'ArrowLeft', altKey: true });
    expect(w.emitted('reorder')).toBeUndefined();
  });

  it('the tab describes how to reorder to the screen reader', () => {
    const w = mountStrip({ reorderHint: 'Alt + arrow changes the position' });
    const id = tabs(w)[0]?.attributes('aria-describedby');
    expect(id).toBeTruthy();
    expect(w.find(`#${id}`).text()).toBe('Alt + arrow changes the position');
  });

  it('the type of the internal drag is its own, not to be taken for a file', () => {
    expect(THUMBNAIL_DRAG_TYPE).not.toBe('Files');
  });

  it('without reorderable, Alt + arrow is only navigation', async () => {
    const w = mountStrip({ reorderable: false });
    await w.find('[role="tablist"]').trigger('keydown', { key: 'ArrowRight', altKey: true });
    expect(w.emitted('reorder')).toBeUndefined();
  });
});
