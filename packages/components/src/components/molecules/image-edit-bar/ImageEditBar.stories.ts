import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent } from 'storybook/test';
import { responsive } from '../../../../.storybook/responsive';
import {
  generateMockData,
  imageEditBarNoPermissionsMock,
  imageEditBarPortugueseMock,
  imageEditBarSingleMock,
} from './ImageEditBar.mock';
import {
  IMAGE_EDIT_LABELS_PT_BR,
  type ImageEditBarProps,
  IMAGE_EDIT_LABELS as T,
} from './ImageEditBar.types';
import ImageEditBar from './ImageEditBar.vue';

/** The bar on a dark surface, as it sits under a picture. */
const renderBar = (args: ImageEditBarProps) => ({
  components: { ImageEditBar },
  setup: () => ({ args }),
  template: `<div style="max-width: 720px; background: #0f172a; border-radius: 8px;">
    <ImageEditBar v-bind="args" />
  </div>`,
});

/**
 * ImageEditBar — the edit actions of a collection of images.
 *
 * Objective: one bar for every place where pictures are attached to a record:
 * upload, choose an existing file, move the image in focus and remove it. It
 * knows nothing about where the files go — it only emits what the person
 * asked for. Every text comes from `labels`, with English defaults.
 */
const meta: Meta<typeof ImageEditBar> = {
  title: '02 - Molecules/ImageEditBar',
  component: ImageEditBar,
  tags: ['autodocs'],
  parameters: {
    backgrounds: { default: 'dark' },
    docs: {
      description: {
        component:
          'The edit actions of a collection of images, knowing nothing about the back end: ' +
          'upload (the native picker; dragging and pasting belong to whatever wraps the ' +
          'bar), choose existing, move the image in focus and remove — with the ' +
          'confirmation in here, and the focus starting on **Cancel**. Each denied ' +
          'permission hides its action.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    'onUpload-files': fn(),
    'onChoose-existing': fn(),
    onRemove: fn(),
    onMove: fn(),
  },
  render: args => renderBar(args),
} satisfies Meta<typeof ImageEditBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const button = (root: HTMLElement, label: string): HTMLButtonElement | null =>
  Array.from(root.querySelectorAll('button')).find(
    b => b.textContent?.trim() === label || b.getAttribute('aria-label') === label
  ) ?? null;

/** Finds a button that has to be there; the story fails when it is not. */
const mustHave = (root: HTMLElement, label: string): HTMLButtonElement => {
  const found = button(root, label);
  if (!found) throw new Error(`No button "${label}"`);
  return found;
};

/** Every action; remove only goes out after it is confirmed. */
export const Complete: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(mustHave(canvasElement, T.remove));
    await expect(canvasElement.querySelector('[role="alertdialog"]')).not.toBeNull();
    await expect(document.activeElement?.textContent?.trim()).toBe(T.cancel);
    await expect(args.onRemove).not.toHaveBeenCalled();

    await userEvent.click(mustHave(canvasElement, T.confirm));
    await expect(args.onRemove).toHaveBeenCalledTimes(1);

    await userEvent.click(mustHave(canvasElement, T.moveBefore));
    await expect(args.onMove).toHaveBeenCalledWith(-1);
  },
};

/** A field of a single image, with an image: upload becomes replace, with no move. */
export const SingleImage: Story = {
  name: 'Single image',
  args: { ...imageEditBarSingleMock },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, T.replace)).not.toBeNull();
    await expect(button(canvasElement, T.moveAfter)).toBeNull();
  },
};

/** With no permission the bar does not even exist — there is no disabled button to look at. */
export const NoPermissions: Story = {
  name: 'No permissions',
  args: { ...imageEditBarNoPermissionsMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.storytype-image-edit-bar')).toBeNull();
  },
};

/** Every text replaced through `labels`, here with the ready Brazilian Portuguese set. */
export const CustomLabels: Story = {
  name: 'Custom labels (pt-BR)',
  args: { ...imageEditBarPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, IMAGE_EDIT_LABELS_PT_BR.upload)).not.toBeNull();
    await expect(button(canvasElement, IMAGE_EDIT_LABELS_PT_BR.remove)).not.toBeNull();
  },
};

/**
 * Custom properties — the colours come from the
 * `--storytype-image-edit-bar-…` properties of an ancestor and, without them,
 * from the `--storytype-image-viewer-…` ones shared by the family.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  decorators: [
    () => ({
      template:
        '<div style="--storytype-image-edit-bar-danger:#fde68a;' +
        '--storytype-image-viewer-text-muted:#f0abfc"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    expect(getComputedStyle(mustHave(canvasElement, T.remove)).color).toBe('rgb(253, 230, 138)');
    const hint = canvasElement.querySelector('.storytype-image-edit-bar__hint');
    expect(getComputedStyle(hint as Element).color).toBe('rgb(240, 171, 252)');
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements.
 */
export const Styles: Story = {
  play: async ({ canvasElement }) => {
    const bar = canvasElement.querySelector('.storytype-image-edit-bar');
    expect(getComputedStyle(bar as Element).columnGap).toBe('8px');
    const upload = getComputedStyle(mustHave(canvasElement, T.upload));
    expect(upload.color).toBe('rgb(96, 165, 250)');
    expect(upload.borderTopColor).toBe('rgb(59, 130, 246)');
    expect(canvasElement.querySelector('input[type="file"]')).not.toBeVisible();
  },
};

/**
 * Responsive — the bar at a phone, a tablet and a desktop width, one under the
 * other (§9.6 of the standard).
 */
export const Responsive: Story = {
  ...responsive(args => renderBar(args as ImageEditBarProps)),
};
