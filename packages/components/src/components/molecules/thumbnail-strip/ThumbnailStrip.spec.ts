import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { generateMockData, sampleThumbnail, VARIATION_ITEMS_MOCK } from './ThumbnailStrip.mock';
import type { ThumbnailStripItem } from './ThumbnailStrip.types';
import ThumbnailStrip from './ThumbnailStrip.vue';

const ITEMS: ThumbnailStripItem[] = [
  { id: 'a', label: 'Original' },
  { id: 'b', label: 'Context' },
  { id: 'c', label: 'Detail' },
  { id: 'd', label: 'High contrast' },
];

function mountStrip(props: Record<string, unknown> = {}) {
  return mount(ThumbnailStrip, {
    props: { items: ITEMS, modelValue: 0, label: 'IMAGES', ...props },
    slots: {
      thumbnail: `<template #thumbnail="{ item, index, selected }">
        <span class="mini" :data-id="item.id" :data-index="index" :data-sel="selected" />
      </template>`,
    },
  });
}

function tabs(wrapper: ReturnType<typeof mountStrip>) {
  return wrapper.findAll('[role="tab"]');
}

describe('ThumbnailStrip — structure and selection', () => {
  it('renders one role="tab" per item inside a labelled role="tablist"', () => {
    const wrapper = mountStrip({ ariaLabel: 'Images of the record' });
    const tablist = wrapper.find('[role="tablist"]');

    expect(tablist.exists()).toBe(true);
    expect(tablist.attributes('aria-label')).toBe('Images of the record');
    expect(tabs(wrapper)).toHaveLength(ITEMS.length);
  });

  it('only the selected one has aria-selected and the selection class', () => {
    const wrapper = mountStrip({ modelValue: 2 });
    const selected = tabs(wrapper).filter(a => a.attributes('aria-selected') === 'true');

    expect(selected).toHaveLength(1);
    expect(tabs(wrapper)[2]?.attributes('aria-selected')).toBe('true');
    expect(tabs(wrapper)[2]?.classes()).toContain('storytype-thumbnail-strip__item--selected');
  });

  it('roving tabindex: 0 on the selected one, -1 on the others (a single Tab stop)', () => {
    const wrapper = mountStrip({ modelValue: 1 });

    expect(tabs(wrapper).map(a => a.attributes('tabindex'))).toEqual(['-1', '0', '-1', '-1']);
  });

  it('shows the label of the strip and the 1-based counter', () => {
    const wrapper = mountStrip({ modelValue: 1, label: 'IMAGES' });

    expect(wrapper.find('.storytype-thumbnail-strip__label').text()).toBe('IMAGES');
    expect(wrapper.find('.storytype-thumbnail-strip__counter').text()).toBe('2 / 4');
  });

  it('the counter takes an injected format (translation stays outside the component)', () => {
    const wrapper = mountStrip({
      modelValue: 0,
      formatCounter: (index: number, total: number) => `${index} of ${total}`,
    });

    expect(wrapper.find('.storytype-thumbnail-strip__counter').text()).toBe('1 of 4');
  });

  it('with a single item there is no counter nor arrows — the strip is just the thumbnail', () => {
    const wrapper = mountStrip({ items: [ITEMS[0]], modelValue: 0 });

    expect(wrapper.find('.storytype-thumbnail-strip__counter').exists()).toBe(false);
    expect(wrapper.find('.storytype-thumbnail-strip__arrow--previous').exists()).toBe(false);
    expect(wrapper.find('.storytype-thumbnail-strip__arrow--next').exists()).toBe(false);
  });

  it('the thumbnail slot receives the item, the index and the selection', () => {
    const wrapper = mountStrip({ modelValue: 3 });
    const minis = wrapper.findAll('.mini');

    expect(minis.map(m => m.attributes('data-id'))).toEqual(['a', 'b', 'c', 'd']);
    expect(minis.map(m => m.attributes('data-index'))).toEqual(['0', '1', '2', '3']);
    expect(minis.map(m => m.attributes('data-sel'))).toEqual(['false', 'false', 'false', 'true']);
  });

  it('the label per item is opt-in (a strip of images hides it, one of variations shows it)', () => {
    expect(mountStrip().findAll('.storytype-thumbnail-strip__item-label')).toHaveLength(0);

    const withLabels = mountStrip({ showLabels: true });
    expect(withLabels.findAll('.storytype-thumbnail-strip__item-label').map(r => r.text())).toEqual(
      ['Original', 'Context', 'Detail', 'High contrast']
    );
  });
});

describe('ThumbnailStrip — navigation', () => {
  it('clicking a thumbnail emits update:modelValue with the index', async () => {
    const wrapper = mountStrip({ modelValue: 0 });

    await tabs(wrapper)[2]?.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toEqual([[2]]);
  });

  it('clicking the one already selected emits nothing (nothing changed)', async () => {
    const wrapper = mountStrip({ modelValue: 2 });

    await tabs(wrapper)[2]?.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('the arrows walk one step and wrap around at the ends', async () => {
    const wrapper = mountStrip({ modelValue: 0 });

    await wrapper.find('.storytype-thumbnail-strip__arrow--previous').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[3]]);

    await wrapper.setProps({ modelValue: 3 });
    await wrapper.find('.storytype-thumbnail-strip__arrow--next').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([[3], [0]]);
  });

  it('circular=false stops at the ends instead of wrapping around', async () => {
    const wrapper = mountStrip({ modelValue: 0, circular: false });

    await wrapper.find('.storytype-thumbnail-strip__arrow--previous').trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(
      wrapper.find('.storytype-thumbnail-strip__arrow--previous').attributes('disabled')
    ).toBeDefined();
  });

  it('←/→ on the tablist move the selection and consume the event', async () => {
    const wrapper = mountStrip({ modelValue: 1 });

    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.emitted('update:modelValue')).toEqual([[2]]);

    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('update:modelValue')).toEqual([[2], [0]]);
  });

  it('Home/End go to the first and to the last', async () => {
    const wrapper = mountStrip({ modelValue: 2 });

    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'Home' });
    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'End' });

    expect(wrapper.emitted('update:modelValue')).toEqual([[0], [3]]);
  });

  it('a key with no mapping emits nothing', async () => {
    const wrapper = mountStrip({ modelValue: 0 });

    await wrapper.find('[role="tablist"]').trigger('keydown', { key: 'a' });

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});

describe('ThumbnailStrip — focus (tablist pattern: one Tab stop, arrows inside)', () => {
  /** Mounts in the document, with the parent holding the v-model, as a real screen does. */
  function mountControlled(initialIndex = 1) {
    return mount(
      {
        components: { ThumbnailStrip },
        data: () => ({ index: initialIndex, items: ITEMS }),
        template: `<ThumbnailStrip v-model="index" :items="items" label="IMAGES">
          <template #thumbnail="{ item }"><span class="mini">{{ item.id }}</span></template>
        </ThumbnailStrip>`,
      },
      { attachTo: document.body }
    );
  }

  it('the arrows ‹ › stay out of the Tab order: the keyboard already walks with the tablist arrows', () => {
    const wrapper = mountStrip();

    expect(wrapper.find('.storytype-thumbnail-strip__arrow--previous').attributes('tabindex')).toBe(
      '-1'
    );
    expect(wrapper.find('.storytype-thumbnail-strip__arrow--next').attributes('tabindex')).toBe(
      '-1'
    );
  });

  it('→ moves the selection AND the focus to the new tab (a real roving tabindex)', async () => {
    const parent = mountControlled(1);
    try {
      const all = parent.findAll('[role="tab"]');
      (all[1]?.element as HTMLElement).focus();
      expect(document.activeElement).toBe(all[1]?.element);

      await parent.find('[role="tablist"]').trigger('keydown', { key: 'ArrowRight' });
      await nextTick();

      expect(all[2]?.attributes('aria-selected')).toBe('true');
      expect(all[2]?.attributes('tabindex')).toBe('0');
      expect(document.activeElement).toBe(all[2]?.element);
    } finally {
      parent.unmount();
    }
  });

  it('a selection coming from OUTSIDE (an arrow beside the picture, a global shortcut) does not steal the focus from someone typing', async () => {
    const parent = mountControlled(0);
    try {
      const field = document.createElement('input');
      document.body.appendChild(field);
      field.focus();

      (parent.vm as unknown as { index: number }).index = 2;
      await nextTick();

      expect(parent.findAll('[role="tab"]')[2]?.attributes('aria-selected')).toBe('true');
      expect(document.activeElement).toBe(field);
      field.remove();
    } finally {
      parent.unmount();
    }
  });
});

describe('ThumbnailStrip — presentation', () => {
  it('appearance and orientation become modifier classes', () => {
    expect(mountStrip().classes()).toContain('storytype-thumbnail-strip--flat');
    expect(mountStrip({ appearance: 'overlay' }).classes()).toContain(
      'storytype-thumbnail-strip--overlay'
    );
    expect(mountStrip({ orientation: 'vertical' }).classes()).toContain(
      'storytype-thumbnail-strip--vertical'
    );
  });

  it('brings the selected thumbnail into view, without breaking where there is no scrollIntoView', async () => {
    const wrapper = mountStrip({ modelValue: 0 });
    const target = tabs(wrapper)[2]?.element as HTMLElement;
    const scrollIntoView = vi.fn();
    Object.defineProperty(target, 'scrollIntoView', { value: scrollIntoView, configurable: true });

    await wrapper.setProps({ modelValue: 2 });

    expect(scrollIntoView).toHaveBeenCalled();

    // without the API (plain jsdom), the change must not blow up
    const withoutApi = mountStrip({ modelValue: 0 });
    await expect(withoutApi.setProps({ modelValue: 1 })).resolves.not.toThrow();
  });

  it('the mock exports items ready for the story', () => {
    expect(VARIATION_ITEMS_MOCK.length).toBeGreaterThan(1);
    expect(VARIATION_ITEMS_MOCK[0]).toHaveProperty('id');
    expect(generateMockData().props.items.length).toBeGreaterThan(1);
    expect(sampleThumbnail(0)).toMatch(/^data:image\/svg\+xml,/);
  });
});
