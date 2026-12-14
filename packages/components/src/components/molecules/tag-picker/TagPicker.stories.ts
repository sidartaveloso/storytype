import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent } from 'storybook/test';
import { responsive } from '../../../../.storybook/responsive';
import {
  generateMockData,
  tagPickerFlatMock,
  tagPickerHighlightedMock,
  tagPickerPortugueseMock,
  tagPickerWarningMock,
} from './TagPicker.mock';
import { TAG_PICKER_LABELS_PT_BR, type TagPickerProps } from './TagPicker.types';
import TagPicker from './TagPicker.vue';

const renderPicker = (args: TagPickerProps) => ({
  components: { TagPicker },
  setup: () => ({ args }),
  template: `<div style="padding: 8px"><TagPicker v-bind="args" /></div>`,
});

/**
 * TagPicker — the box to choose a tag, by the keyboard.
 *
 * Objective: one box for every screen in which a stretch of text gets a tag.
 * It opens at the cursor with the list of what can go there; typing filters,
 * the arrows walk the list, `Enter` or `Tab` uses the option, `Esc` closes.
 * The options come from outside, with a group, a description and other names
 * they are found by.
 */
const meta: Meta<typeof TagPicker> = {
  title: '02 - Molecules/TagPicker',
  component: TagPicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A combobox with a list, as in the ARIA practices guide: the focus stays in the ' +
          'field and the highlighted option is told by `aria-activedescendant`. The filter ' +
          'has no regard for accents or case, and puts what starts with the term first. It ' +
          'emits `choose` with the id of the option and `close` when the person leaves.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    onChoose: fn(),
    onClose: fn(),
  },
  render: args => renderPicker(args),
} satisfies Meta<typeof TagPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const fieldOf = (root: HTMLElement): HTMLInputElement => {
  const field = root.querySelector<HTMLInputElement>('[role="combobox"]');
  if (!field) throw new Error('No field');
  return field;
};

const activeOf = (root: HTMLElement): string =>
  root.querySelector('[aria-selected="true"] span')?.textContent?.trim() ?? '';

/** It opens with the focus in the field; the arrows walk and Enter uses. */
export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const field = fieldOf(canvasElement);
    await expect(document.activeElement).toBe(field);
    await expect(activeOf(canvasElement)).toBe('Person');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(activeOf(canvasElement)).toBe('Date');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChoose).toHaveBeenCalledWith('date');
  },
};

/** Typing filters, with no regard for accents or case, and Tab uses what is left. */
export const Filtering: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.type(fieldOf(canvasElement), 'DE');
    const labels = Array.from(canvasElement.querySelectorAll('[role="option"] span:first-child'));
    await expect(labels.map(label => label.textContent?.trim())).toEqual(['Deadline', 'Decision']);
    await expect(canvasElement.querySelector('[role="status"]')?.textContent).toBe('2 options.');
    await userEvent.keyboard('{Tab}');
    await expect(args.onChoose).toHaveBeenCalledWith('deadline');
  },
};

/** Found by another name: "keeper" brings the person. */
export const Keywords: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.type(fieldOf(canvasElement), 'keeper');
    await expect(activeOf(canvasElement)).toBe('Person');
    await expect(canvasElement.querySelectorAll('[role="option"]')).toHaveLength(1);
  },
};

/** Nothing answers to what was typed. */
export const Empty: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.type(fieldOf(canvasElement), 'zzz');
    await expect(canvasElement.querySelector('[role="listbox"]')).toBeNull();
    await expect(canvasElement.textContent).toContain('Nothing with that name.');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChoose).not.toHaveBeenCalled();
  },
};

/** It opens on the option the host points at. */
export const Highlighted: Story = {
  args: { ...tagPickerHighlightedMock },
  play: async ({ canvasElement }) => {
    await expect(activeOf(canvasElement)).toBe('Deadline');
  },
};

/** The last choice did not hold: the box says why, and the field carries the reason. */
export const Warning: Story = {
  args: { ...tagPickerWarningMock },
  play: async ({ canvasElement }) => {
    const warning = canvasElement.querySelector('.storytype-tag-picker__warning');
    await expect(warning?.textContent).toBe('"next week" is not a date.');
    await expect(fieldOf(canvasElement).getAttribute('aria-describedby')).toBe(warning?.id);
  },
};

/** A flat list, with no groups nor descriptions. */
export const Flat: Story = {
  args: { ...tagPickerFlatMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[role="group"]')).toHaveLength(0);
    await expect(canvasElement.querySelectorAll('[role="option"]')).toHaveLength(6);
  },
};

/** Esc closes without choosing. */
export const Closing: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(fieldOf(canvasElement));
    await userEvent.keyboard('{Escape}');
    await expect(args.onClose).toHaveBeenCalledTimes(1);
    await expect(args.onChoose).not.toHaveBeenCalled();
  },
};

/** A click uses the option. */
export const ByMouse: Story = {
  name: 'By mouse',
  play: async ({ canvasElement, args }) => {
    const place = Array.from(canvasElement.querySelectorAll<HTMLElement>('[role="option"]')).find(
      option => option.textContent?.includes('Place')
    );
    if (!place) throw new Error('No option "Place"');
    await userEvent.click(place);
    await expect(args.onChoose).toHaveBeenCalledWith('place');
  },
};

/** Every text in Brazilian Portuguese; "funcao", with no accent, finds "Função". */
export const Portuguese: Story = {
  args: { ...tagPickerPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).toContain(TAG_PICKER_LABELS_PT_BR.close);
    await userEvent.type(fieldOf(canvasElement), 'funcao');
    await expect(activeOf(canvasElement)).toBe('Função');
    await expect(canvasElement.querySelector('[role="status"]')?.textContent).toBe('1 opção.');
  },
};

/**
 * Custom properties — the colours and the width come from the
 * `--storytype-tag-picker-…` properties of an ancestor.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  decorators: [
    () => ({
      template:
        '<div style="--storytype-tag-picker-accent:#0f766e;' +
        '--storytype-tag-picker-width:260px;' +
        '--storytype-tag-picker-radius:0"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.storytype-tag-picker') as HTMLElement;
    const active = canvasElement.querySelector('[aria-selected="true"]') as HTMLElement;
    await expect(getComputedStyle(box).width).toBe('260px');
    await expect(getComputedStyle(active).backgroundColor).toBe('rgb(15, 118, 110)');
  },
};

/**
 * Responsive — the box at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard). It does not take the focus here: three
 * boxes on one page would fight for it.
 */
export const Responsive: Story = {
  ...responsive(args => renderPicker({ ...(args as TagPickerProps), autofocus: false })),
};
