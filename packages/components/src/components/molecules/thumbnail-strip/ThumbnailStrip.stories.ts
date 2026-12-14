import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent } from 'storybook/test';
import { responsive } from '../../../../.storybook/responsive';
import {
  generateMockData,
  IMAGE_ITEMS_MOCK,
  sampleThumbnails,
  thumbnailStripVariationsMock,
  VARIATION_ITEMS_MOCK,
} from './ThumbnailStrip.mock';
import {
  THUMBNAIL_STRIP_APPEARANCES,
  THUMBNAIL_STRIP_ORIENTATIONS,
  type ThumbnailStripProps,
} from './ThumbnailStrip.types';
import ThumbnailStrip from './ThumbnailStrip.vue';

/** One generated picture per sample item, by its id. */
const PICTURES = sampleThumbnails([...IMAGE_ITEMS_MOCK, ...VARIATION_ITEMS_MOCK]);

const THUMBNAIL = `<img
  :src="pictures[item.id]"
  alt=""
  style="display: block; inline-size: 100%; block-size: 100%; object-fit: cover"
/>`;

/** The strip on a dark surface, each thumbnail drawn through the slot. */
const renderStrip = (args: ThumbnailStripProps) => ({
  components: { ThumbnailStrip },
  setup: () => ({ args, pictures: PICTURES }),
  template: `<div style="max-width: 640px; padding: 16px; background: #0f172a;">
    <ThumbnailStrip v-bind="args">
      <template #thumbnail="{ item }">${THUMBNAIL}</template>
    </ThumbnailStrip>
  </div>`,
});

/**
 * ThumbnailStrip — a strip of thumbnails with a single selection.
 *
 * Objective: the chrome around a row (or a column) of thumbnails: the label in
 * upper case, the `2 / 4` counter, the arrows, the scrolling with snap and the
 * `tablist` semantics. Whoever uses it draws each thumbnail through the
 * `thumbnail` slot, so the same piece serves a strip of pictures and a strip
 * of variations of one picture.
 */
const meta: Meta<typeof ThumbnailStrip> = {
  title: '02 - Molecules/ThumbnailStrip',
  component: ThumbnailStrip,
  tags: ['autodocs'],
  parameters: {
    backgrounds: { default: 'dark' },
    docs: {
      description: {
        component:
          'A strip of thumbnails with a single selection — the CHROME, not the content: the ' +
          'label in upper case, the `2 / 4` counter, the arrows `‹ ›`, scrolling with snap ' +
          'and the `tablist` semantics (roving `tabindex`, `←/→`, `Home`/`End`).\n\n' +
          'Whoever uses it draws each thumbnail, through the `thumbnail` slot — that is how ' +
          'a viewer can use the SAME piece twice: once for the pictures of a subject, once ' +
          'for the variations of one picture (other framings of the same source).',
      },
    },
  },
  argTypes: {
    appearance: { control: 'select', options: [...THUMBNAIL_STRIP_APPEARANCES] },
    orientation: { control: 'select', options: [...THUMBNAIL_STRIP_ORIENTATIONS] },
  },
  args: {
    ...generateMockData().props,
  },
  render: args => renderStrip(args),
} satisfies Meta<typeof ThumbnailStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A strip of images: the counter, no label per item. */
export const Images: Story = {
  args: { items: IMAGE_ITEMS_MOCK, modelValue: 1, label: 'Images' },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelectorAll('[role="tab"]');
    expect(tabs).toHaveLength(4);
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true');
    expect(canvasElement.querySelector('.storytype-thumbnail-strip__counter')?.textContent).toBe(
      '2 / 4'
    );
  },
};

/** A strip of variations: a label under each thumbnail, no counter. */
export const Variations: Story = {
  args: { ...thumbnailStripVariationsMock },
};

/** Over a picture: a translucent card. */
export const Overlay: Story = {
  args: {
    items: IMAGE_ITEMS_MOCK,
    modelValue: 0,
    label: 'Images',
    appearance: 'overlay',
  },
};

/** A column: the shape the strip takes beside the picture. */
export const Vertical: Story = {
  args: {
    items: VARIATION_ITEMS_MOCK,
    modelValue: 0,
    label: 'Variations',
    orientation: 'vertical',
    showLabels: true,
    counter: false,
  },
};

/** With a single item everything that is navigation goes away — the thumbnail is left. */
export const SingleItem: Story = {
  name: 'Single item',
  args: { items: IMAGE_ITEMS_MOCK.slice(0, 1), modelValue: 0, label: 'Images' },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector('.storytype-thumbnail-strip__counter')).toBeNull();
    expect(canvasElement.querySelector('.storytype-thumbnail-strip__arrow--next')).toBeNull();
  },
};

/**
 * Reorderable: dragging a thumbnail over another, or Alt + arrow on the
 * focused tab, asks for `reorder(from, to)`. The list belongs to whoever uses
 * the strip.
 */
export const Reorderable: Story = {
  args: {
    items: IMAGE_ITEMS_MOCK,
    modelValue: 1,
    label: 'Images',
    reorderable: true,
    reorderHint: 'Alt + arrow changes the position; dragging does too.',
    onReorder: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const tabs = canvasElement.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs[0]?.draggable).toBe(true);
    tabs[1]?.focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(args.onReorder).toHaveBeenCalledWith(1, 2);
  },
};

/**
 * Custom properties — the colours come from the
 * `--storytype-thumbnail-strip-…` properties of an ancestor and, without
 * them, from the `--storytype-image-viewer-…` ones shared by the family.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  args: { items: IMAGE_ITEMS_MOCK, modelValue: 1, label: 'Images' },
  decorators: [
    () => ({
      template:
        '<div style="--storytype-thumbnail-strip-text-muted:#fde68a;' +
        '--storytype-image-viewer-text:#f0abfc"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector('.storytype-thumbnail-strip__label');
    const arrow = canvasElement.querySelector('.storytype-thumbnail-strip__arrow--next');
    expect(getComputedStyle(label as Element).color).toBe('rgb(253, 230, 138)');
    expect(getComputedStyle(arrow as Element).color).toBe('rgb(240, 171, 252)');
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements, and the size
 * of the thumbnail comes from the props.
 */
export const Styles: Story = {
  args: {
    items: IMAGE_ITEMS_MOCK,
    modelValue: 1,
    label: 'Images',
    thumbnailWidth: 96,
    thumbnailHeight: 54,
  },
  play: async ({ canvasElement }) => {
    const track = canvasElement.querySelector('.storytype-thumbnail-strip__track');
    expect(getComputedStyle(track as Element).columnGap).toBe('10px');
    const thumbnail = canvasElement.querySelector('.storytype-thumbnail-strip__thumbnail');
    expect(getComputedStyle(thumbnail as Element).width).toBe('96px');
    expect(getComputedStyle(thumbnail as Element).height).toBe('54px');
  },
};

/**
 * Responsive — the strip at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard).
 */
export const Responsive: Story = {
  ...responsive(args => renderStrip(args as ThumbnailStripProps)),
};
