import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { PRINT_FRAGMENT_STYLE_ATTRIBUTE } from '../../../utils/print-fragment';
import {
  fragmentCellsMock,
  generateMockData,
  printSheetGridDoesNotFitMock,
  printSheetGridMixedMock,
  stickerFragmentMock,
} from './PrintSheetGrid.mock';
import type {
  PrintSheetGridCell,
  PrintSheetGridLayout,
  PrintSheetGridProps,
} from './PrintSheetGrid.types';
import PrintSheetGrid from './PrintSheetGrid.vue';

interface MountOptions {
  slots?: Record<string, string>;
  attachTo?: HTMLElement;
}

const mountGrid = (props: Partial<PrintSheetGridProps> = {}, options: MountOptions = {}) =>
  mount(PrintSheetGrid, { props: { ...generateMockData().props, ...props }, ...options });

const adopted = () => document.head.querySelectorAll(`[${PRINT_FRAGMENT_STYLE_ATTRIBUTE}]`);

const copies = (count: number): PrintSheetGridCell[] =>
  Array.from({ length: count }, (_, i) => ({
    key: `copy-${i}`,
    source: { kind: 'fragment', html: stickerFragmentMock('AB-1201') },
  }));

// Every sheet goes, so the stylesheets each one adopted are released.
enableAutoUnmount(afterEach);

afterEach(() => {
  for (const element of adopted()) element.remove();
});

describe('PrintSheetGrid', () => {
  it('lays the cells out on as many pages as needed — 2×2 stickers per A4', () => {
    const wrapper = mountGrid();
    const pages = wrapper.findAll('.storytype-print-page');
    expect(pages).toHaveLength(2);
    expect(pages[0]?.findAll('.storytype-print-cell')).toHaveLength(4);
    expect(pages[1]?.findAll('.storytype-print-cell')).toHaveLength(1);
  });

  it('emits the layout with the grid and the page count', () => {
    const wrapper = mountGrid();
    const [layout] = wrapper.emitted('layout')?.at(-1) as [PrintSheetGridLayout];
    expect(layout).toMatchObject({ status: 'ready', pageCount: 2, grid: { columns: 2, rows: 2 } });
  });

  it('writes the sheet stylesheet with the @page rule and its own class names', () => {
    const css = mountGrid().find('style').text();
    expect(css).toContain('@page { size: 210mm 297mm; margin: 0mm; }');
    expect(css).toContain('.storytype-print-grid{');
    expect(css).toContain('.storytype-print-cell>.storytype-print-cell__content{');
  });

  it('draws the four crop marks in each cell, or none', () => {
    expect(
      mountGrid().findAll('.storytype-print-cell')[0]?.findAll('.storytype-print-cell__mark')
    ).toHaveLength(4);
    expect(mountGrid({ cropMarks: false }).findAll('.storytype-print-cell__mark')).toHaveLength(0);
  });

  it('inlines a fragment without its style, and frames or marks empty the other cells', () => {
    const wrapper = mountGrid(printSheetGridMixedMock);
    const contents = wrapper.findAll('.storytype-print-cell__content');
    expect(contents[0]?.find('article.demo-sticker').exists()).toBe(true);
    expect(contents[0]?.html()).not.toContain('<style');
    const frame = contents[1]?.find('iframe');
    expect(frame?.attributes('title')).toBe('Printable item');
    expect(frame?.classes()).toContain('storytype-print-cell__frame');
    expect(contents[2]?.text()).toBe('Nothing to print');
  });

  it('takes its texts from the labels', () => {
    const wrapper = mountGrid({
      ...printSheetGridMixedMock,
      labels: { empty: 'Nada', frameTitle: 'Item' },
    });
    expect(wrapper.find('.storytype-print-cell__empty').text()).toBe('Nada');
    expect(wrapper.find('iframe').attributes('title')).toBe('Item');
  });

  it('adopts each fragment stylesheet once, however many cells use it, and releases it on unmount', () => {
    const wrapper = mountGrid({ cells: copies(6) }, { attachTo: document.body });
    expect(adopted()).toHaveLength(1);
    wrapper.unmount();
    expect(adopted()).toHaveLength(0);
  });

  it('releases a stylesheet no cell uses any more', async () => {
    const wrapper = mountGrid({ cells: fragmentCellsMock }, { attachTo: document.body });
    expect(adopted()).toHaveLength(1);
    await wrapper.setProps({
      cells: [{ key: 'x', source: { kind: 'fragment', html: '<style>.other{}</style><p>x</p>' } }],
    });
    expect(adopted()).toHaveLength(1);
    expect(adopted()[0]?.textContent).toBe('.other{}');
    wrapper.unmount();
  });

  it('is a print scope, where -ink-2 follows the ink that reaches it', () => {
    expect(mountGrid().classes()).toContain('storytype-print-scope');
  });

  it('puts the black-and-white class on the sheet in bw mode', () => {
    expect(mountGrid({ printMode: 'bw' }).classes()).toContain('storytype-print-bw');
    expect(mountGrid().classes()).not.toContain('storytype-print-bw');
  });

  it('lets the content slot draw the cell, with the cell and its index across pages', () => {
    const wrapper = mountGrid(
      {},
      {
        slots: {
          content: `<template #content="{ cell, index }"><b>{{ index }}:{{ cell.key }}</b></template>`,
        },
      }
    );
    expect(wrapper.findAll('b').map(b => b.text())).toEqual([
      '0:AB-1201',
      '1:AB-1202',
      '2:AB-1203',
      '3:AB-1204',
      '4:AB-1205',
    ]);
  });

  it('shows an alert instead of the sheet when the cell does not fit the paper', () => {
    const wrapper = mountGrid(printSheetGridDoesNotFitMock);
    expect(wrapper.find('[role="alert"]').text()).toBe('The item does not fit on this paper.');
    expect(wrapper.find('.storytype-print-page').exists()).toBe(false);
    expect(wrapper.find('style').exists()).toBe(false);
    const [layout] = wrapper.emitted('layout')?.at(-1) as [PrintSheetGridLayout];
    expect(layout.status).toBe('does-not-fit');
  });

  it('respects maxColumns', () => {
    const wrapper = mountGrid({ maxColumns: 1 });
    expect(wrapper.findAll('.storytype-print-page')).toHaveLength(3);
  });
});
