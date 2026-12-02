import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import { responsiveOf } from '../../../../.storybook/responsive';
import { usePrintMode } from '../../../composables/use-print-mode';
import { PAPERS } from '../../../utils/print-geometry';
import {
  fragmentCellsMock,
  generateMockData,
  printSheetGridBlackAndWhiteMock,
  printSheetGridDoesNotFitMock,
  printSheetGridMixedMock,
  printSheetGridPortugueseMock,
} from './PrintSheetGrid.mock';
import type { PrintSheetGridLayout } from './PrintSheetGrid.types';
import PrintSheetGrid from './PrintSheetGrid.vue';

/**
 * PrintSheetGrid — N printable items on paper, for a print shop.
 *
 * Objective: the composed sheet — as many cells as fit on a page (art + bleed
 * + a frame with the crop marks), on as many pages as needed, with the `@page`
 * rule — from the geometry of `utils/print-geometry`. Each cell is an inlined
 * fragment (its CSS adopted once), an item page in an iframe, or empty; the
 * `content` slot draws anything else. `printMode: 'bw'` turns the
 * `--storytype-print-*` colours grey. It emits `layout` with the page count.
 */
const meta: Meta<typeof PrintSheetGrid> = {
  title: '04 - Templates/PrintSheetGrid',
  component: PrintSheetGrid,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The composed print sheet: cells of art + bleed + crop marks laid out on pages, with ' +
          'the `@page` rule. Cells are inlined fragments, iframes, empty, or the `content` slot. ' +
          'Every visible text comes from `labels`, with English defaults.',
      },
    },
  },
  argTypes: {
    printMode: { control: 'inline-radio', options: ['color', 'bw'] },
    cropMarks: { control: 'boolean' },
    maxColumns: { control: 'number' },
  },
  args: {
    ...generateMockData().props,
  },
  decorators: [
    () => ({ template: '<div style="padding:16px;background:#dfe4e8"><story /></div>' }),
  ],
} satisfies Meta<typeof PrintSheetGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('.storytype-print-page')).toHaveLength(2);
    expect(canvasElement.querySelectorAll('.storytype-print-cell')).toHaveLength(5);
  },
};

/**
 * Black and white — the fragment draws with `--storytype-print-ink`, so the
 * class turns its border and text grey.
 */
export const BlackAndWhite: Story = {
  name: 'Black and white',
  args: { ...printSheetGridBlackAndWhiteMock },
  play: async ({ canvasElement }) => {
    const sticker = canvasElement.querySelector('.demo-sticker') as HTMLElement;
    await waitFor(() => expect(getComputedStyle(sticker).color).toBe('rgb(17, 17, 17)'));
  },
};

/**
 * Mixed sources — an inlined fragment, an item page in a frame, and a cell
 * with nothing to print.
 */
export const MixedSources: Story = {
  name: 'Mixed sources',
  args: { ...printSheetGridMixedMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByTitle('Printable item').tagName).toBe('IFRAME');
    expect(canvas.getByText('Nothing to print')).toBeTruthy();
    // The fragment's root fills the cell's content box: art + bleed.
    const sticker = canvasElement.querySelector('.demo-sticker') as HTMLElement;
    const content = sticker.closest('.storytype-print-cell__content') as HTMLElement;
    expect(sticker.getBoundingClientRect().height).toBeCloseTo(
      content.getBoundingClientRect().height,
      0
    );
  },
};

/** Labels — every text from the props. */
export const CustomLabels: Story = {
  name: 'Custom labels',
  args: { ...printSheetGridPortugueseMock },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByText('Nada para imprimir')).toBeTruthy();
    expect(canvas.getByTitle('Item para impressão')).toBeTruthy();
  },
};

/** Without crop marks — the frame stays, the marks go. */
export const WithoutCropMarks: Story = {
  name: 'Without crop marks',
  args: { cropMarks: false },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('.storytype-print-cell__mark')).toHaveLength(0);
  },
};

/** A3 — the same stickers, more per page. */
export const A3: Story = {
  args: { paper: PAPERS.a3 },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelectorAll('.storytype-print-page')).toHaveLength(1);
  },
};

/** Custom cell — the `content` slot draws the content, with the cell and its index. */
export const CustomCell: Story = {
  name: 'Custom cell',
  render: args => ({
    components: { PrintSheetGrid },
    setup: () => ({ args }),
    template: `
      <PrintSheetGrid v-bind="args">
        <template #content="{ cell, index }">
          <div style="height:100%;display:flex;align-items:center;justify-content:center;background:#fff;border:1px dashed #4a5c70;color:#1b3147;font:11pt system-ui">
            #{{ index + 1 }} · {{ cell.key }}
          </div>
        </template>
      </PrintSheetGrid>
    `,
  }),
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByText('#5 · AB-1205')).toBeTruthy();
  },
};

/** Does not fit — a 300mm banner on A4: an alert instead of the sheet. */
export const DoesNotFit: Story = {
  name: 'Does not fit',
  args: { ...printSheetGridDoesNotFitMock },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByRole('alert').textContent).toContain('does not fit');
  },
};

/**
 * With print mode — `usePrintMode` drives the sheet: the toggle switches it,
 * the choice is remembered, and the `layout` event feeds the page count.
 */
export const WithPrintMode: Story = {
  name: 'With print mode',
  render: args => ({
    components: { PrintSheetGrid },
    setup: () => {
      const mode = usePrintMode({ storageKey: 'storytype-print-mode-story' });
      const pages = ref(0);
      const onLayout = (layout: PrintSheetGridLayout) => {
        pages.value = layout.status === 'ready' ? layout.pageCount : 0;
      };
      return { args, mode, pages, onLayout };
    },
    template: `
      <div>
        <div role="group" aria-label="Print mode" style="display:flex;gap:8px;align-items:center;margin-bottom:12px;font:13px system-ui;color:#1b3147">
          <button type="button" :aria-pressed="!mode.isBlackAndWhite" @click="mode.setPrintMode('color')">Colour</button>
          <button type="button" :aria-pressed="mode.isBlackAndWhite" @click="mode.setPrintMode('bw')">Black and white</button>
          <span data-testid="pages">{{ pages }} pages</span>
        </div>
        <PrintSheetGrid v-bind="args" :print-mode="mode.printMode" @layout="onLayout" />
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByTestId('pages').textContent).toBe('2 pages');
    await userEvent.click(canvas.getByRole('button', { name: 'Black and white' }));
    const sheet = canvasElement.querySelector('.storytype-print-sheet-grid') as HTMLElement;
    await waitFor(() => expect(sheet.classList.contains('storytype-print-bw')).toBe(true));
    await userEvent.click(canvas.getByRole('button', { name: 'Colour' }));
    await waitFor(() => expect(sheet.classList.contains('storytype-print-bw')).toBe(false));
  },
};

/**
 * Brand colours — a project sets the three print colours on an ancestor
 * (`-ink-2` too: it is derived where it is declared, not where `-ink` is
 * changed), and the black-and-white class on the sheet still wins.
 */
export const BrandColors: Story = {
  name: 'Brand colours',
  render: args => ({
    components: { PrintSheetGrid },
    setup: () => ({ args }),
    template: `
      <div style="--storytype-print-ink:#071d35;--storytype-print-ink-2:color-mix(in srgb, #071d35 92%, #ffffff);--storytype-print-muted:#4a5c70">
        <PrintSheetGrid v-bind="args" />
        <PrintSheetGrid v-bind="args" print-mode="bw" style="margin-top:16px" />
      </div>
    `,
  }),
  args: { cells: fragmentCellsMock.slice(0, 1) },
  play: async ({ canvasElement }) => {
    const [brand, bw] = [...canvasElement.querySelectorAll('.demo-sticker')] as HTMLElement[];
    const [brandCode, bwCode] = [
      ...canvasElement.querySelectorAll('.demo-sticker__code'),
    ] as HTMLElement[];
    expect(getComputedStyle(brand as HTMLElement).color).toBe('rgb(7, 29, 53)');
    // `-ink-2` follows the brand, not the neutral default.
    const probe = document.createElement('span');
    probe.style.color = 'color-mix(in srgb, #071d35 92%, #ffffff)';
    canvasElement.append(probe);
    expect(getComputedStyle(brandCode as HTMLElement).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    expect(getComputedStyle(bw as HTMLElement).color).toBe('rgb(17, 17, 17)');
    expect(getComputedStyle(bwCode as HTMLElement).color).toBe('rgb(27, 27, 27)');
  },
};

/**
 * Responsive — the component at a phone, a tablet and a desktop width, one
 * under the other (§9.6 of the standard). The paper keeps its size in mm.
 */
export const Responsive: Story = { ...responsiveOf(PrintSheetGrid) };
