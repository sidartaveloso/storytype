import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutGrid,
  Pause,
  Play,
  Printer,
  RotateCcw,
} from '@lucide/vue';
import type { Meta, StoryObj } from '@storybook/vue3';
import { expect } from 'storybook/test';
import { generateMockData, iconWithLabelMock } from './Icon.mock';
import Icon from './Icon.vue';

const SAMPLE = {
  bookmark: Bookmark,
  'book-open': BookOpen,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'file-text': FileText,
  'layout-grid': LayoutGrid,
  pause: Pause,
  play: Play,
  printer: Printer,
  'rotate-ccw': RotateCcw,
};

/**
 * Icon — draws an icon component.
 *
 * Objective: one way to draw icons, whatever library they come from. It takes
 * the icon component (the `@lucide/vue` icons, or any component that accepts
 * `size` and `stroke-width`), keeps it from shrinking in a flex row and makes
 * it decorative unless it has a name of its own.
 */
const meta: Meta<typeof Icon> = {
  title: '01 - Atoms/Icon',
  component: Icon,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Draws an icon component (for instance from `@lucide/vue`) with a size and a stroke ' +
          'width. Decorative (`aria-hidden`) unless it gets an `ariaLabel`.',
      },
    },
  },
  argTypes: {
    icon: {
      control: 'select',
      options: Object.keys(SAMPLE),
      mapping: SAMPLE,
    },
  },
  args: {
    ...generateMockData().props,
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = {
  name: 'With label',
  args: { ...iconWithLabelMock },
};

export const Sizes: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({
      Play,
      sizes: [14, 18, 24, 32].map(size => ({ size, label: `${size} px` })),
    }),
    template:
      '<div style="display:flex;gap:16px;align-items:center">' +
      '<Icon v-for="s in sizes" :key="s.size" :icon="Play" :size="s.size" :aria-label="s.label" />' +
      '</div>',
  }),
};

export const Sample: Story = {
  name: 'A sample of icons',
  render: () => ({
    components: { Icon },
    setup: () => ({ icons: Object.entries(SAMPLE) }),
    template:
      '<div style="display:flex;gap:16px">' +
      '<Icon v-for="[name, icon] in icons" :key="name" :icon="icon" :aria-label="name" />' +
      '</div>',
  }),
};

/**
 * Styles — the icon keeps its size in a narrow flex row.
 */
export const Styles: Story = {
  render: () => ({
    components: { Icon },
    setup: () => ({ Play }),
    template:
      '<div style="display:flex;width:40px"><Icon :icon="Play" aria-label="Play" />' +
      '<span>A long text that would squeeze the icon</span></div>',
  }),
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('.storytype-icon') as SVGElement;
    expect(getComputedStyle(svg).flexShrink).toBe('0');
    expect(svg.getBoundingClientRect().width).toBe(18);
  },
};
