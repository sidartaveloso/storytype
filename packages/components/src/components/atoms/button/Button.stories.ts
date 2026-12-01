import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutGrid,
  Play,
  Printer,
} from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ref } from 'vue';
import {
  buttonIconOnlyMock,
  buttonPressedMock,
  buttonPrimaryMock,
  generateMockData,
} from './Button.mock';
import { BUTTON_SIZES, BUTTON_VARIANTS } from './Button.types';
import Button from './Button.vue';

const ICONS = { none: undefined, play: Play, 'chevron-right': ChevronRight, printer: Printer };

/**
 * Button — outline, primary or ghost, with an optional icon.
 *
 * Objective: one button for toolbars and players: the same height as the
 * other controls, the icon on the left, `pressed` for the current choice of a
 * group, and an icon-only form that still has a name. Sizes and colours come
 * from `--storytype-button-…` custom properties, set on any ancestor or on the
 * button itself.
 */
const meta: Meta<typeof Button> = {
  title: '01 - Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Outline (default), primary or ghost button, `md` (40px) or `sm` (32px), with an ' +
          'optional icon on the left. `pressed` marks the current choice (`aria-pressed`). ' +
          'Without slot text it is icon-only and takes its name from `ariaLabel`. Colours and ' +
          'sizes come from `--storytype-button-…` custom properties.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: [...BUTTON_VARIANTS] },
    size: { control: 'select', options: [...BUTTON_SIZES] },
    icon: { control: 'select', options: Object.keys(ICONS), mapping: ICONS },
  },
  args: {
    ...generateMockData().props,
    onClick: fn(),
  },
  render: args => ({
    components: { Button },
    setup: () => ({ args }),
    template: '<Button v-bind="args">Start</Button>',
  }),
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = {};

export const Primary: Story = { args: { ...buttonPrimaryMock } };

export const Ghost: Story = { args: { variant: 'ghost' } };

export const Small: Story = { args: { size: 'sm', icon: Printer } };

export const Pressed: Story = { args: { ...buttonPressedMock } };

export const Disabled: Story = { args: { ...buttonPrimaryMock, disabled: true } };

export const IconOnly: Story = {
  name: 'Icon only',
  args: { ...buttonIconOnlyMock },
  render: args => ({
    components: { Button },
    setup: () => ({ args }),
    template: '<Button v-bind="args" />',
  }),
};

/**
 * A group — the current choice is `pressed`; the others say `aria-pressed="false"`.
 */
export const Group: Story = {
  render: () => ({
    components: { Button },
    setup: () => {
      const mode = ref('grid');
      const modes = [
        { id: 'grid', icon: LayoutGrid, text: 'Grid' },
        { id: 'book', icon: BookOpen, text: 'Book' },
        { id: 'text', icon: FileText, text: 'Text' },
      ];
      return { mode, modes };
    },
    template:
      '<div role="group" aria-label="Reading mode" style="display:flex;gap:8px">' +
      '<Button v-for="m in modes" :key="m.id" size="sm" :icon="m.icon" :pressed="mode === m.id" ' +
      '@click="mode = m.id">{{ m.text }}</Button></div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const book = canvas.getByRole('button', { name: 'Book' });
    expect(book).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(book);
    expect(book).toHaveAttribute('aria-pressed', 'true');
    expect(canvas.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'false');
  },
};

/**
 * Interaction — a click emits `click`; a disabled button emits nothing.
 */
export const Interaction: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Start' }));
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/**
 * Custom properties — colours and sizes set on an ancestor reach the button.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  render: () => ({
    components: { Button },
    setup: () => ({ Play, ChevronLeft }),
    template:
      '<div style="display:flex;gap:8px;--storytype-button-height:48px;' +
      '--storytype-button-radius:999px;--storytype-button-primary-bg:#7a1f4f;' +
      '--storytype-button-font-size:15px">' +
      '<Button variant="primary" :icon="Play">Start</Button>' +
      '<Button :icon="ChevronLeft" aria-label="Previous" />' +
      '</div>',
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const start = getComputedStyle(canvas.getByRole('button', { name: 'Start' }));
    expect(start.height).toBe('48px');
    expect(start.borderTopLeftRadius).toBe('999px');
    expect(start.backgroundColor).toBe('rgb(122, 31, 79)');
    expect(start.fontSize).toBe('15px');
    const previous = canvas.getByRole('button', { name: 'Previous' });
    expect(previous.getBoundingClientRect().width).toBe(48);
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements.
 */
export const Styles: Story = {
  args: { ...buttonPrimaryMock },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Start' });
    const style = getComputedStyle(button);
    expect(style.height).toBe('40px');
    expect(style.backgroundColor).toBe('rgb(44, 63, 145)');
    expect(style.color).toBe('rgb(255, 255, 255)');
  },
};
