import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ImageEditBar from '../../molecules/image-edit-bar/ImageEditBar.vue';
import ThumbnailStrip from '../../molecules/thumbnail-strip/ThumbnailStrip.vue';
import type { ImageVariantsViewerProps, ViewerImage } from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

const ROOT = 'storytype-image-variants-viewer';

const A: ViewerImage = { id: 'a', src: '/a.jpg', caption: 'Front' };
const B: ViewerImage = { id: 'b', src: '/b.jpg', caption: 'Side' };
const C: ViewerImage = { id: 'c', src: '/c.jpg', caption: 'Back' };
const IMAGES: ViewerImage[] = [A, B, C];

const mounted: { unmount: () => void }[] = [];

function mountViewer(props: Partial<ImageVariantsViewerProps> = {}) {
  const w = mount(ImageVariantsViewer, {
    props: { images: IMAGES, editable: true, ...props },
    attachTo: document.body,
  });
  mounted.push(w);
  return w;
}

type Viewer = ReturnType<typeof mountViewer>;

const bar = (w: Viewer) => w.findComponent(ImageEditBar);

function imagesStrip(w: Viewer) {
  const strip = w
    .findAllComponents(ThumbnailStrip)
    .find(s => s.classes().includes(`${ROOT}__strip--images`));
  if (!strip) throw new Error('the strip of images is not rendered');
  return strip;
}

const png = (name = 'new.png') => new File(['x'], name, { type: 'image/png' });
const pdf = () => new File(['x'], 'doc.pdf', { type: 'application/pdf' });

/** jsdom has no DataTransfer: the organism only reads `types` and `files` */
function withFiles(files: File[]) {
  return { types: ['Files'], files, dropEffect: 'none' };
}

function paste(target: Element, files: File[]) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', { value: { files, types: ['Files'] } });
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
  );
});

afterEach(() => {
  while (mounted.length) mounted.pop()?.unmount();
  vi.unstubAllGlobals();
});

describe('ImageVariantsViewer — editing: on and off', () => {
  it('by default it is only a viewer: no edit bar and no dragging in the thumbnails', () => {
    const w = mountViewer({ editable: false });
    expect(bar(w).exists()).toBe(false);
    expect(imagesStrip(w).props('reorderable')).toBe(false);
  });

  it('read-only wins over editable', () => {
    const w = mountViewer({ readonly: true });
    expect(bar(w).exists()).toBe(false);
    expect(imagesStrip(w).props('reorderable')).toBe(false);
  });

  it('editable shows the bar and makes the strip reorderable', () => {
    const w = mountViewer();
    expect(bar(w).exists()).toBe(true);
    expect(imagesStrip(w).props('reorderable')).toBe(true);
  });

  it('the permissions reach the bar, and without reorder the strip does not drag', () => {
    const w = mountViewer({ editPermissions: { reorder: false, remove: false } });
    expect(bar(w).props('permissions')).toMatchObject({
      reorder: false,
      remove: false,
      upload: true,
    });
    expect(imagesStrip(w).props('reorderable')).toBe(false);
  });

  it('with no images, the bar is still there for the first one', () => {
    const w = mountViewer({ images: [] });
    expect(bar(w).exists()).toBe(true);
    expect(bar(w).props('hasImage')).toBe(false);
  });

  it('with no images, the strip of variants does not show up with empty cards', () => {
    const w = mountViewer({ images: [] });
    expect(w.find(`.${ROOT}__strip--variants`).exists()).toBe(false);
  });
});

describe('ImageVariantsViewer — upload', () => {
  it('the file of the picker goes out in upload-files', () => {
    const w = mountViewer();
    const photo = png();
    bar(w).vm.$emit('upload-files', [photo], 'picker');
    expect(w.emitted('upload-files')).toEqual([[[photo], 'picker']]);
  });

  it('dropping files over the component uploads only the images, with the origin "drop"', async () => {
    const w = mountViewer();
    const photo = png();
    await w.trigger('dragenter', { dataTransfer: withFiles([photo]) });
    expect(w.classes()).toContain(`${ROOT}--dropping`);
    await w.trigger('dragover', { dataTransfer: withFiles([photo]) });
    await w.trigger('drop', { dataTransfer: withFiles([photo, pdf()]) });

    expect(w.emitted('upload-files')).toEqual([[[photo], 'drop']]);
    expect(w.classes()).not.toContain(`${ROOT}--dropping`);
  });

  it('dropping only what is not an image emits nothing', async () => {
    const w = mountViewer();
    await w.trigger('drop', { dataTransfer: withFiles([pdf()]) });
    expect(w.emitted('upload-files')).toBeUndefined();
  });

  it('pasting (Ctrl+V) with the focus in the component uploads, with the origin "paste"', () => {
    const w = mountViewer();
    const button = w.find('button').element as HTMLButtonElement;
    button.focus();
    const photo = png('pasted.png');
    const event = paste(button, [photo]);

    expect(w.emitted('upload-files')).toEqual([[[photo], 'paste']]);
    expect(event.defaultPrevented).toBe(true);
  });

  it('pasting into a text field outside is none of the business of the component', () => {
    const w = mountViewer();
    const field = document.createElement('input');
    document.body.appendChild(field);
    field.focus();
    paste(field, [png()]);
    field.remove();

    expect(w.emitted('upload-files')).toBeUndefined();
  });

  it('with the pointer over the component, pasting works even with no focus inside', async () => {
    const w = mountViewer();
    await w.trigger('pointerenter');
    paste(document.body, [png()]);
    expect(w.emitted('upload-files')).toHaveLength(1);

    await w.trigger('pointerleave');
    paste(document.body, [png()]);
    expect(w.emitted('upload-files')).toHaveLength(1);
  });

  it('read-only: dropping and pasting do nothing', async () => {
    const w = mountViewer({ readonly: true });
    await w.trigger('drop', { dataTransfer: withFiles([png()]) });
    await w.trigger('pointerenter');
    paste(document.body, [png()]);
    expect(w.emitted('upload-files')).toBeUndefined();
  });

  it('without the permission to upload, dropping and pasting do nothing either', async () => {
    const w = mountViewer({ editPermissions: { upload: false } });
    await w.trigger('drop', { dataTransfer: withFiles([png()]) });
    await w.trigger('pointerenter');
    paste(document.body, [png()]);
    expect(w.emitted('upload-files')).toBeUndefined();
  });

  it('single image: of two files dropped, only the first one goes', async () => {
    const w = mountViewer({ images: [A], multiple: false });
    const [one, two] = [png('1.png'), png('2.png')];
    await w.trigger('drop', { dataTransfer: withFiles([one, two]) });
    expect(w.emitted('upload-files')).toEqual([[[one], 'drop']]);
    expect(bar(w).props('multiple')).toBe(false);
  });
});

describe('ImageVariantsViewer — choose existing and remove', () => {
  it('choose existing goes up just as it came', () => {
    const w = mountViewer();
    bar(w).vm.$emit('choose-existing');
    expect(w.emitted('choose-existing')).toHaveLength(1);
  });

  it('remove (already confirmed in the bar) goes out with the id of the image in focus', () => {
    const w = mountViewer({ index: 1 });
    bar(w).vm.$emit('remove');
    expect(w.emitted('remove')).toEqual([['b']]);
  });
});

describe('ImageVariantsViewer — reorder', () => {
  it('dragging in the strip becomes the new order of the ids', () => {
    const w = mountViewer();
    imagesStrip(w).vm.$emit('reorder', 0, 2);
    expect(w.emitted('reorder')).toEqual([[['b', 'c', 'a']]]);
  });

  it('when the host applies the new order, the selection follows the image in focus', async () => {
    const w = mountViewer({ index: 0 });
    imagesStrip(w).vm.$emit('reorder', 0, 2);
    expect(w.emitted('update:index')).toBeUndefined();

    await w.setProps({ images: [B, C, A] });
    expect(w.emitted('update:index')?.at(-1)).toEqual([2]);
  });

  it('the host that does not apply the order leaves the selection alone', async () => {
    const w = mountViewer({ index: 0 });
    imagesStrip(w).vm.$emit('reorder', 0, 2);
    await w.setProps({ images: [...IMAGES, { id: 'd', src: '/d.jpg' }] });
    expect(w.emitted('update:index')).toBeUndefined();
  });

  it('the move buttons of the bar walk with the image in focus', () => {
    const w = mountViewer({ index: 1 });
    expect(bar(w).props('canMoveBefore')).toBe(true);
    expect(bar(w).props('canMoveAfter')).toBe(true);
    bar(w).vm.$emit('move', 1);
    expect(w.emitted('reorder')).toEqual([[['a', 'c', 'b']]]);
  });

  it('at the ends, the bar does not offer to move out of the list', () => {
    const w = mountViewer({ index: 0 });
    expect(bar(w).props('canMoveBefore')).toBe(false);
    expect(bar(w).props('canMoveAfter')).toBe(true);
  });

  it('a single image does not reorder', () => {
    const w = mountViewer({ images: [A], multiple: false });
    expect(bar(w).props('canMoveBefore')).toBe(false);
    expect(bar(w).props('canMoveAfter')).toBe(false);
  });
});
