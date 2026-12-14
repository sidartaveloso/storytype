import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent } from 'storybook/test';
import { responsive } from '../../../../.storybook/responsive';
import {
  generateMockData,
  TEXT_GUTTER_LINE_HEIGHT_MOCK,
  TEXT_GUTTER_SAMPLE_TEXT,
  TEXT_GUTTER_SECTIONS_MOCK,
  textGutterLinesMock,
  textGutterNoSectionsMock,
  textGutterPortugueseMock,
} from './TextGutter.mock';
import type { TextGutterProps } from './TextGutter.types';
import TextGutter from './TextGutter.vue';

/** The gutter beside the text it numbers, drawn with the same line height and no wrapping. */
const renderGutter = (args: TextGutterProps) => ({
  components: { TextGutter },
  setup: () => ({ args, text: TEXT_GUTTER_SAMPLE_TEXT, lineHeight: TEXT_GUTTER_LINE_HEIGHT_MOCK }),
  template: `<div style="display: flex; gap: 14px; overflow-x: auto; background: #fff; color: #1c2333">
    <TextGutter v-bind="args" style="flex: none" />
    <pre :style="{
      margin: 0,
      font: '15px system-ui, sans-serif',
      lineHeight: lineHeight + 'px',
      whiteSpace: 'pre',
    }">{{ text }}</pre>
  </div>`,
});

/**
 * TextGutter — the gutter at the left of a text.
 *
 * Objective: tell where one is in a long text, and take the reader to a
 * section. It shows the number of each paragraph (or of each line) and, where
 * a section starts, a chip in the place of the number. The marks say where
 * they are in characters; whoever draws the text gives the height of each.
 */
const meta: Meta<typeof TextGutter> = {
  title: '02 - Molecules/TextGutter',
  component: TextGutter,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The marks come from `paragraphMarks(text, sections)` and the heights (`tops`) from ' +
          'whoever draws the text, because only the text knows where its lines break. The ' +
          'tagged text editor measures and passes them on its own; here the sample text does ' +
          'not wrap, so the heights are counted from the lines. The chip emits `go` with its ' +
          'section.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    onGo: fn(),
  },
  render: args => renderGutter(args),
} satisfies Meta<typeof TextGutter>;

export default meta;
type Story = StoryObj<typeof meta>;

const chipsOf = (root: HTMLElement): HTMLButtonElement[] =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.storytype-text-gutter__chip'));

const numbersOf = (root: HTMLElement): string[] =>
  Array.from(root.querySelectorAll('.storytype-text-gutter__number')).map(
    number => number.textContent?.trim() ?? ''
  );

/** One number per written paragraph; the chip of a section takes the place of its number. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await expect(numbersOf(canvasElement)).toEqual(['1', '3', '4', '6', '7', '9']);
    const chips = chipsOf(canvasElement);
    await expect(chips.map(chip => chip.textContent?.trim())).toEqual(['§1', '§2', '§3']);
    const second = chips[1];
    if (!second) throw new Error('No second chip');
    await userEvent.click(second);
    await expect(args.onGo).toHaveBeenCalledWith(TEXT_GUTTER_SECTIONS_MOCK[1]);
  },
};

/** Each mark sits beside the first line of its paragraph. */
export const Aligned: Story = {
  play: async ({ canvasElement }) => {
    const gutter = canvasElement.querySelector('.storytype-text-gutter') as HTMLElement;
    const chip = chipsOf(canvasElement)[0] as HTMLElement;
    const middle =
      chip.getBoundingClientRect().top +
      chip.getBoundingClientRect().height / 2 -
      gutter.getBoundingClientRect().top;
    // Section 1 is the third line of the text.
    await expect(Math.round(middle)).toBe(Math.round(2.5 * TEXT_GUTTER_LINE_HEIGHT_MOCK));
  },
};

/** By line: every line has a number, and the chip covers the number of its line. */
export const Lines: Story = {
  args: { ...textGutterLinesMock },
  play: async ({ canvasElement }) => {
    await expect(numbersOf(canvasElement)).toHaveLength(12);
    const hidden = Array.from(
      canvasElement.querySelectorAll('.storytype-text-gutter__number--under-chip')
    ).map(number => number.textContent?.trim());
    await expect(hidden).toEqual(['3', '7', '11']);
    await expect(chipsOf(canvasElement)).toHaveLength(3);
  },
};

/** A text with no sections: only numbers, hidden from the screen reader. */
export const NoSections: Story = {
  name: 'No sections',
  args: { ...textGutterNoSectionsMock },
  play: async ({ canvasElement }) => {
    const gutter = canvasElement.querySelector('.storytype-text-gutter') as HTMLElement;
    await expect(gutter.getAttribute('aria-hidden')).toBe('true');
    await expect(numbersOf(canvasElement)).toHaveLength(9);
    await expect(chipsOf(canvasElement)).toHaveLength(0);
  },
};

/** By the keyboard: Tab reaches the chips, and Enter uses the one in focus. */
export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const [first] = chipsOf(canvasElement);
    if (!first) throw new Error('No chip');
    first.focus();
    await userEvent.tab();
    await expect(document.activeElement).toBe(chipsOf(canvasElement)[1]);
    await userEvent.keyboard('{Enter}');
    await expect(args.onGo).toHaveBeenCalledWith(TEXT_GUTTER_SECTIONS_MOCK[1]);
  },
};

/** Every text in Brazilian Portuguese. */
export const Portuguese: Story = {
  args: { ...textGutterPortugueseMock },
  play: async ({ canvasElement }) => {
    const gutter = canvasElement.querySelector('.storytype-text-gutter') as HTMLElement;
    await expect(gutter.getAttribute('aria-label')).toBe('Seções');
    await expect(chipsOf(canvasElement)[2]?.getAttribute('aria-label')).toBe(
      'Ir para Section 3 — Closing'
    );
  },
};

/**
 * Custom properties — the width, the rule and the colours of the chip come
 * from the `--storytype-text-gutter-…` properties of an ancestor.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  decorators: [
    () => ({
      template:
        '<div style="--storytype-text-gutter-width:64px;' +
        '--storytype-text-gutter-chip:#fef3c7;' +
        '--storytype-text-gutter-chip-text:#78350f;' +
        '--storytype-text-gutter-chip-border:#b45309;' +
        '--storytype-text-gutter-chip-radius:0"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const gutter = canvasElement.querySelector('.storytype-text-gutter') as HTMLElement;
    const chip = chipsOf(canvasElement)[0] as HTMLElement;
    await expect(getComputedStyle(gutter).width).toBe('64px');
    await expect(getComputedStyle(chip).backgroundColor).toBe('rgb(254, 243, 199)');
    await expect(getComputedStyle(chip).borderTopLeftRadius).toBe('0px');
  },
};

/**
 * Responsive — the gutter at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard).
 */
const sideBySide = responsive(args => renderGutter(args as TextGutterProps));

export const Responsive: Story = {
  ...sideBySide,
  parameters: {
    ...sideBySide.parameters,
    a11y: {
      config: {
        rules: [
          /**
           * An artefact of this story, not a debt: it draws the same text three
           * times on one page, so the list of sections shows three times with
           * the same name. On a real page there is one text and one list. Only
           * this rule is off, and only here.
           */
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
};
