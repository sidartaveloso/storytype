import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, userEvent } from 'storybook/test';
import { responsive } from '../../../../.storybook/responsive';
import {
  DOCUMENT_SHEET_SAMPLE_TEXT,
  documentSheetNoDeskMock,
  documentSheetPortugueseMock,
  generateMockData,
} from './DocumentSheet.mock';
import {
  DOCUMENT_SHEET_LABELS_PT_BR,
  type DocumentSheetProps,
  DOCUMENT_SHEET_LABELS as T,
} from './DocumentSheet.types';
import DocumentSheet from './DocumentSheet.vue';

const TEXT_STYLE =
  'margin: 0; font: 15px/1.8 system-ui, sans-serif; white-space: pre-wrap; overflow-wrap: anywhere;';

/** The sheet with a text to read on it. */
const renderSheet = (args: DocumentSheetProps) => ({
  components: { DocumentSheet },
  setup: () => ({ args, text: DOCUMENT_SHEET_SAMPLE_TEXT, style: TEXT_STYLE }),
  template: `<DocumentSheet v-bind="args"><p :style="style">{{ text }}</p></DocumentSheet>`,
});

/**
 * DocumentSheet — the sheet of a document editor on its desk.
 *
 * Objective: one page for reading and for writing a document. The sheet has
 * document width, square corners and grows with the text; the desk behind it
 * takes the whole width. What goes on the sheet comes by the slot: a text to
 * read or an editable area.
 */
const meta: Meta<typeof DocumentSheet> = {
  title: '04 - Templates/DocumentSheet',
  component: DocumentSheet,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The sheet of a document editor: document width (`--storytype-document-sheet-width`, ' +
          '820px), centred, square corners, growing with its content, over a desk that takes ' +
          'the whole width. The slot takes the text to read or the editable area. For a ' +
          'physical page in mm, of fixed height, use `PrintSheet`.',
      },
    },
  },
  args: { ...generateMockData().props },
  render: args => renderSheet(args),
} satisfies Meta<typeof DocumentSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

const sheetOf = (root: HTMLElement): HTMLElement => {
  const sheet = root.querySelector<HTMLElement>('.storytype-document-sheet__sheet');
  if (!sheet) throw new Error('No sheet');
  return sheet;
};

/** The sheet centred on the desk, with square corners. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const sheet = sheetOf(canvasElement);
    await expect(sheet.getAttribute('aria-label')).toBe(T.sheet);
    await expect(getComputedStyle(sheet).borderRadius).toBe('0px');
    const desk = canvasElement.querySelector('.storytype-document-sheet') as HTMLElement;
    // The desk goes from edge to edge; the sheet is never wider than a document.
    await expect(desk.getBoundingClientRect().width).toBe(canvasElement.clientWidth);
    await expect(sheet.getBoundingClientRect().width).toBeLessThanOrEqual(820);
  },
};

/** An editable area on the sheet: the sheet grows with what is typed. */
export const Editable: Story = {
  render: args => ({
    components: { DocumentSheet },
    setup: () => ({ args, text: DOCUMENT_SHEET_SAMPLE_TEXT, style: TEXT_STYLE }),
    template: `<DocumentSheet v-bind="args">
      <div
        contenteditable="true"
        role="textbox"
        aria-multiline="true"
        aria-label="Text of the minutes"
        :style="style + 'outline: none; min-height: 240px;'"
      >{{ text }}</div>
    </DocumentSheet>`,
  }),
  play: async ({ canvasElement }) => {
    const sheet = sheetOf(canvasElement);
    const area = canvasElement.querySelector('[role="textbox"]') as HTMLElement;
    const before = sheet.getBoundingClientRect().height;
    await userEvent.click(area);
    await userEvent.type(area, '{Enter}{Enter}One more line.{Enter}And another.');
    await expect(area.textContent).toContain('One more line.');
    await expect(sheet.getBoundingClientRect().height).toBeGreaterThan(before);
  },
};

/** Without the desk: only the sheet, for a host that already has a background. */
export const NoDesk: Story = {
  name: 'No desk',
  args: { ...documentSheetNoDeskMock },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.storytype-document-sheet') as HTMLElement;
    await expect(getComputedStyle(root).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(root).paddingTop).toBe('0px');
  },
};

/** The desk scrolls, with a height given by the host, and the sheet fills it. */
export const Scrolling: Story = {
  args: { scroll: true },
  render: args => ({
    components: { DocumentSheet },
    setup: () => ({
      args,
      text: Array.from({ length: 6 }, () => DOCUMENT_SHEET_SAMPLE_TEXT).join('\n\n'),
      style: TEXT_STYLE,
    }),
    template: `<div style="height: 420px">
      <DocumentSheet v-bind="args"><p :style="style">{{ text }}</p></DocumentSheet>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const desk = canvasElement.querySelector('.storytype-document-sheet') as HTMLElement;
    await expect(desk.clientHeight).toBe(420);
    await expect(desk.scrollHeight).toBeGreaterThan(desk.clientHeight);
  },
};

/** The accessible name in Brazilian Portuguese. */
export const Portuguese: Story = {
  args: { ...documentSheetPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(sheetOf(canvasElement).getAttribute('aria-label')).toBe(
      DOCUMENT_SHEET_LABELS_PT_BR.sheet
    );
  },
};

/**
 * Custom properties — the width, the paper, the desk and the margins come
 * from the `--storytype-document-sheet-…` properties of an ancestor.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  decorators: [
    () => ({
      template:
        '<div style="--storytype-document-sheet-width:560px;' +
        '--storytype-document-sheet-desk:#1f2937;' +
        '--storytype-document-sheet-paper:#fffbeb;' +
        '--storytype-document-sheet-padding:48px 56px"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const sheet = sheetOf(canvasElement);
    const desk = canvasElement.querySelector('.storytype-document-sheet') as HTMLElement;
    await expect(getComputedStyle(sheet).backgroundColor).toBe('rgb(255, 251, 235)');
    await expect(getComputedStyle(desk).backgroundColor).toBe('rgb(31, 41, 55)');
    await expect(getComputedStyle(sheet).paddingLeft).toBe('56px');
    await expect(sheet.getBoundingClientRect().width).toBeLessThanOrEqual(560);
  },
};

/**
 * Responsive — the sheet at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard).
 */
export const Responsive: Story = {
  ...responsive(args => renderSheet(args as DocumentSheetProps)),
};
