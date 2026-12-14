import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { ref } from 'vue';
import type { FileOrigin } from '../../molecules/image-edit-bar/ImageEditBar.types';
import { IMAGE_EDIT_LABELS as E } from '../../molecules/image-edit-bar/ImageEditBar.types';
import { PHOTO_LABELS_MOCK, PORTRAIT_COLLECTION_MOCK } from './ImageVariantsViewer.mock';
import type { ImageVariantsViewerProps, ViewerImage } from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

/** A picture of the mock with no focal point: only the source and the caption matter while editing. */
function plainPicture({ id, src, caption }: ViewerImage): ViewerImage {
  return { id, src, caption };
}

const [FRONT, THREE_QUARTER, LEFT_SIDE, RIGHT_SIDE] = PORTRAIT_COLLECTION_MOCK.map(plainPicture);

if (!FRONT || !THREE_QUARTER || !LEFT_SIDE || !RIGHT_SIDE) {
  throw new Error('The portrait collection of the mock needs four pictures');
}

/** The pictures the record starts with */
const PHOTOS: ViewerImage[] = [FRONT, THREE_QUARTER, LEFT_SIDE];

/** The picture that the "library of the host" gives back when an existing file is asked for */
const LIBRARY_PHOTO: ViewerImage = RIGHT_SIDE;

/** Captions of the starting pictures, in their starting order */
const CAPTION = {
  front: FRONT.caption ?? '',
  threeQuarter: THREE_QUARTER.caption ?? '',
  leftSide: LEFT_SIDE.caption ?? '',
  library: LIBRARY_PHOTO.caption ?? '',
};

/** The proportion of the pictures of the mock (portrait, 1024×1536), as the window states it */
const PORTRAIT_ASPECT_RATIO = '1024 / 1536';

interface EditingArgs extends ImageVariantsViewerProps {
  onUploadFiles: (files: File[], origin: FileOrigin) => void;
  onChooseExisting: () => void;
  onRemove: (id: string) => void;
  onReorder: (ids: string[]) => void;
}

/**
 * ImageVariantsViewer — editing the collection of images.
 *
 * Objective: show the edit actions the organism gains with `editable` (upload
 * through the picker, by dropping and by pasting; choose existing; remove with
 * confirmation; reorder by dragging and by keyboard) and what turns each of
 * them off (`readonly`, `editPermissions`, `multiple: false`).
 *
 * The render is a fake host: it keeps the list and reacts to the events as a
 * real back end would (a new file goes to the end, so does an existing one,
 * remove takes out, reorder reorders), besides passing each event on to the
 * spy of the story.
 */
const meta: Meta<EditingArgs> = {
  title: '03 - Organisms/ImageVariantsViewer/Editing',
  component: ImageVariantsViewer as never,
  tags: ['autodocs'],
  decorators: [
    () => ({
      template:
        '<div style="height: calc(100vh - 2rem); min-height: 560px; display: flex; flex-direction: column;"><story /></div>',
    }),
  ],
  args: {
    height: '100%',
    editable: true,
    title: 'Photos of the subject',
    labels: PHOTO_LABELS_MOCK,
    onUploadFiles: fn(),
    onChooseExisting: fn(),
    onRemove: fn(),
    onReorder: fn(),
  },
  render: args => ({
    components: { ImageVariantsViewer },
    setup() {
      const images = ref<ViewerImage[]>([...(args.images ?? [])]);
      const index = ref(args.index ?? 0);
      let uploaded = 0;

      function upload(files: File[], origin: FileOrigin) {
        args.onUploadFiles(files, origin);
        const added = files.map(file => ({
          id: `uploaded-${++uploaded}`,
          src: URL.createObjectURL(file),
          caption: file.name,
        }));
        images.value = args.multiple === false ? added : [...images.value, ...added];
        index.value = images.value.length - 1;
      }

      function chooseExisting() {
        args.onChooseExisting();
        images.value = args.multiple === false ? [LIBRARY_PHOTO] : [...images.value, LIBRARY_PHOTO];
        index.value = images.value.length - 1;
      }

      function remove(id: string) {
        args.onRemove(id);
        images.value = images.value.filter(image => image.id !== id);
      }

      function reorder(ids: string[]) {
        args.onReorder(ids);
        const byId = new Map(images.value.map(image => [image.id, image]));
        images.value = ids.flatMap(id => byId.get(id) ?? []);
      }

      const props = () => {
        const {
          onUploadFiles: _upload,
          onChooseExisting: _choose,
          onRemove: _remove,
          onReorder: _reorder,
          images: _images,
          index: _index,
          ...rest
        } = args;
        return rest;
      };

      return { images, index, props, upload, chooseExisting, remove, reorder };
    },
    template: `<ImageVariantsViewer
      v-bind="props()"
      v-model:index="index"
      :images="images"
      @upload-files="upload"
      @choose-existing="chooseExisting"
      @remove="remove"
      @reorder="reorder"
    />`,
  }),
  parameters: {
    docs: {
      description: {
        component:
          'With `editable`, the organism gains the edit bar: **upload** (the picker, ' +
          'dragging and dropping anywhere on the component, pasting with `Ctrl+V`), ' +
          '**choose existing**, **remove** the image in focus (with the confirmation ' +
          'inside the component) and **reorder** (dragging the thumbnails, `Alt + ←/→` ' +
          'on the thumbnail in focus, or the move buttons).\n\n' +
          'The component knows nothing about a back end: it only **emits the intention** ' +
          '(`upload-files`, `choose-existing`, `remove`, `reorder`) and the host — ' +
          'whoever uses the component — updates `images`. `readonly` wins over ' +
          '`editable`, and `editPermissions` hides each action the person may not perform.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<EditingArgs>;

// ─────────────────────────────────────────────────────────────────────────────
// Play helpers
// ─────────────────────────────────────────────────────────────────────────────

const ROOT = '.storytype-image-variants-viewer';
const IMAGES_STRIP = `${ROOT}__strip--images`;

function button(root: HTMLElement, label: string): HTMLButtonElement | null {
  return (
    Array.from(root.querySelectorAll('button')).find(
      b => b.textContent?.trim() === label || b.getAttribute('aria-label') === label
    ) ?? null
  );
}

/** Finds a button that has to be there; the story fails when it is not. */
function mustHave(root: HTMLElement, label: string): HTMLButtonElement {
  const found = button(root, label);
  if (!found) throw new Error(`No button "${label}"`);
  return found;
}

function photoTabs(root: HTMLElement): HTMLElement[] {
  const strip = root.querySelector(IMAGES_STRIP);
  return strip ? Array.from(strip.querySelectorAll<HTMLElement>('[role="tab"]')) : [];
}

/** The tab of the strip of images at a position; the story fails when it is not there. */
function photoTab(root: HTMLElement, position: number): HTMLElement {
  const tab = photoTabs(root)[position];
  if (!tab) throw new Error(`No thumbnail at position ${position}`);
  return tab;
}

function captions(root: HTMLElement): string[] {
  const strip = root.querySelector(IMAGES_STRIP);
  if (!strip) return [];
  return Array.from(strip.querySelectorAll('.storytype-thumbnail-strip__item-label')).map(
    el => el.textContent?.trim() ?? ''
  );
}

/**
 * A picture file made on the spot — a small drawing on a canvas, encoded as
 * PNG — so that the story depends on no asset and on no network. The MIME
 * type is the one `accept: 'image/*'` lets through.
 */
async function pictureFile(name: string): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2d context to draw the picture file');
  context.fillStyle = '#bcd9f2';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#e2503f';
  context.beginPath();
  context.arc(48, 56, 30, 0, Math.PI * 2);
  context.fill();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      result => (result ? resolve(result) : reject(new Error('The canvas gave no PNG'))),
      'image/png'
    );
  });
  return new File([blob], name, { type: 'image/png' });
}

function transferWith(files: File[]): DataTransfer {
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  return transfer;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stories
// ─────────────────────────────────────────────────────────────────────────────

/** Uploading through the file picker: the new photo goes to the end and stays in focus. */
export const UploadThroughThePicker: Story = {
  name: 'Upload through the picker',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    const upload = button(canvasElement, E.upload);
    await expect(upload).not.toBeNull();
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement;
    await expect(input.accept).toBe('image/*');
    await expect(input.multiple).toBe(true);

    const photo = await pictureFile('right-side.png');
    await userEvent.upload(input, photo);

    await expect(args.onUploadFiles).toHaveBeenCalledWith([photo], 'picker');
    await waitFor(() => expect(photoTabs(canvasElement)).toHaveLength(4));
    await expect(captions(canvasElement).at(-1)).toBe('right-side.png');
  },
};

/** Dragging files from outside and dropping them on the component. */
export const DragAndDrop: Story = {
  name: 'Drag and drop',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    const root = canvasElement.querySelector(ROOT) as HTMLElement;
    const photo = await pictureFile('dragged.png');
    const notAnImage = new File(['%PDF'], 'report.pdf', { type: 'application/pdf' });

    root.dispatchEvent(
      new DragEvent('dragenter', {
        bubbles: true,
        cancelable: true,
        dataTransfer: transferWith([photo]),
      })
    );
    await waitFor(() =>
      expect(root.classList).toContain('storytype-image-variants-viewer--dropping')
    );
    await expect(root.textContent).toContain(E.dropToUpload);

    root.dispatchEvent(
      new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: transferWith([photo, notAnImage]),
      })
    );

    await expect(args.onUploadFiles).toHaveBeenCalledWith([photo], 'drop');
    await waitFor(() => expect(photoTabs(canvasElement)).toHaveLength(4));
    await expect(root.classList).not.toContain('storytype-image-variants-viewer--dropping');
  },
};

/** Pasting (Ctrl+V) an image copied from somewhere else, with the focus in the component. */
export const PasteImage: Story = {
  name: 'Paste image',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    const upload = mustHave(canvasElement, E.upload);
    upload.focus();
    const photo = await pictureFile('pasted.png');

    upload.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: transferWith([photo]),
      })
    );

    await expect(args.onUploadFiles).toHaveBeenCalledWith([photo], 'paste');
    await waitFor(() => expect(photoTabs(canvasElement)).toHaveLength(4));
  },
};

/** Choosing a file that is already in the library of the host. */
export const ChooseExisting: Story = {
  name: 'Choose existing',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(mustHave(canvasElement, E.chooseExisting));

    await expect(args.onChooseExisting).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(captions(canvasElement)).toContain(CAPTION.library));
  },
};

/** Remove asks for confirmation; cancelling takes nothing out, confirming takes out the photo in focus. */
export const RemoveWithConfirmation: Story = {
  name: 'Remove with confirmation',
  args: { images: PHOTOS, index: 1 },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(mustHave(canvasElement, E.remove));
    const dialog = canvasElement.querySelector('[role="alertdialog"]') as HTMLElement;
    await expect(dialog).not.toBeNull();
    await expect(dialog.textContent).toContain(E.confirmRemovalTitle);
    await expect(dialog.textContent).toContain(E.confirmRemovalDetail);
    await expect(document.activeElement?.textContent?.trim()).toBe(E.cancel);

    await userEvent.click(mustHave(canvasElement, E.cancel));
    await expect(canvasElement.querySelector('[role="alertdialog"]')).toBeNull();
    await expect(args.onRemove).not.toHaveBeenCalled();
    await expect(photoTabs(canvasElement)).toHaveLength(3);

    await userEvent.click(mustHave(canvasElement, E.remove));
    await userEvent.click(mustHave(canvasElement, E.confirm));

    await expect(args.onRemove).toHaveBeenCalledWith(THREE_QUARTER.id);
    await waitFor(() => expect(captions(canvasElement)).toEqual([CAPTION.front, CAPTION.leftSide]));
  },
};

/** Dragging one thumbnail over another changes the order. */
export const ReorderByDragging: Story = {
  name: 'Reorder by dragging',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    const first = photoTab(canvasElement, 0);
    const third = photoTab(canvasElement, 2);
    await expect(first.draggable).toBe(true);

    const transfer = new DataTransfer();
    first.dispatchEvent(
      new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: transfer })
    );
    third.dispatchEvent(
      new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: transfer })
    );
    third.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer })
    );
    first.dispatchEvent(new DragEvent('dragend', { bubbles: true, dataTransfer: transfer }));

    await expect(args.onReorder).toHaveBeenCalledWith([THREE_QUARTER.id, LEFT_SIDE.id, FRONT.id]);
    await waitFor(() =>
      expect(captions(canvasElement)).toEqual([
        CAPTION.threeQuarter,
        CAPTION.leftSide,
        CAPTION.front,
      ])
    );
    // the dragged photo stays in focus in its new place
    await expect(photoTab(canvasElement, 2).getAttribute('aria-selected')).toBe('true');
    // dragging a thumbnail is not dragging a file: nothing was uploaded
    await expect(args.onUploadFiles).not.toHaveBeenCalled();
  },
};

/** Without a mouse: Alt + arrow on the thumbnail in focus, or the move buttons. */
export const ReorderByKeyboard: Story = {
  name: 'Reorder by keyboard',
  args: { images: PHOTOS },
  play: async ({ canvasElement, args }) => {
    photoTab(canvasElement, 0).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');

    await expect(args.onReorder).toHaveBeenLastCalledWith([
      THREE_QUARTER.id,
      FRONT.id,
      LEFT_SIDE.id,
    ]);
    await waitFor(() => expect(captions(canvasElement)[1]).toBe(CAPTION.front));
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        `${PHOTO_LABELS_MOCK.imagePrefix} 2`
      )
    );

    await userEvent.click(mustHave(canvasElement, E.moveAfter));
    await expect(args.onReorder).toHaveBeenLastCalledWith([
      THREE_QUARTER.id,
      LEFT_SIDE.id,
      FRONT.id,
    ]);
    await waitFor(() =>
      expect(captions(canvasElement)).toEqual([
        CAPTION.threeQuarter,
        CAPTION.leftSide,
        CAPTION.front,
      ])
    );
    // in the last position there is no "move after"
    await waitFor(() => expect(button(canvasElement, E.moveAfter)).toBeNull());
  },
};

/** Read-only: no edit action, nothing drags, pasting does nothing. */
export const ReadOnly: Story = {
  name: 'Read-only',
  args: { images: PHOTOS, readonly: true },
  play: async ({ canvasElement, args }) => {
    for (const label of [E.upload, E.chooseExisting, E.remove, E.moveBefore, E.moveAfter]) {
      await expect(button(canvasElement, label)).toBeNull();
    }
    await expect(canvasElement.querySelector('input[type="file"]')).toBeNull();
    await expect(canvasElement.querySelector(`[aria-label="${E.group}"]`)).toBeNull();
    await expect(photoTab(canvasElement, 0).draggable).toBe(false);

    const target = photoTab(canvasElement, 0);
    target.focus();
    const photo = await pictureFile('pasted.png');
    target.dispatchEvent(
      new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: transferWith([photo]),
      })
    );
    await expect(args.onUploadFiles).not.toHaveBeenCalled();
    await expect(photoTabs(canvasElement)).toHaveLength(3);
  },
};

/** Partial permission: whoever may neither remove nor reorder does not see those buttons. */
export const NoPermissionToRemoveNorReorder: Story = {
  name: 'No permission to remove nor reorder',
  args: { images: PHOTOS, index: 1, editPermissions: { remove: false, reorder: false } },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, E.upload)).not.toBeNull();
    await expect(button(canvasElement, E.chooseExisting)).not.toBeNull();
    await expect(button(canvasElement, E.remove)).toBeNull();
    await expect(button(canvasElement, E.moveBefore)).toBeNull();
    await expect(photoTab(canvasElement, 0).draggable).toBe(false);
  },
};

/**
 * A field of a single image: upload becomes "replace", the new file takes the
 * place of the previous one, and remove leaves the field empty, ready for
 * another.
 */
export const SingleImageReplaceAndRemove: Story = {
  name: 'Single image: replace and remove',
  args: {
    images: [FRONT],
    multiple: false,
    labels: undefined,
    title: 'Cover picture',
  },
  play: async ({ canvasElement, args }) => {
    await expect(button(canvasElement, E.upload)).toBeNull();
    await expect(button(canvasElement, E.replace)).not.toBeNull();
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement;
    await expect(input.multiple).toBe(false);

    const photo = await pictureFile('replacement.png');
    await userEvent.upload(input, photo);
    await expect(args.onUploadFiles).toHaveBeenCalledWith([photo], 'picker');
    await waitFor(() =>
      expect(canvasElement.querySelector<HTMLImageElement>(`${ROOT}__area img`)?.src).toMatch(
        /^blob:/
      )
    );

    await userEvent.click(mustHave(canvasElement, E.remove));
    await userEvent.click(mustHave(canvasElement, E.confirm));
    await expect(args.onRemove).toHaveBeenCalledWith('uploaded-1');
    await waitFor(() => expect(button(canvasElement, E.upload)).not.toBeNull());
    await expect(button(canvasElement, E.remove)).toBeNull();
  },
};

/** Empty and editable: the place of the photo becomes the invitation for the first one. */
export const NoImages: Story = {
  name: 'No images',
  args: { images: [] },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, E.upload)).not.toBeNull();
    await expect(button(canvasElement, E.chooseExisting)).not.toBeNull();
    await expect(button(canvasElement, E.remove)).toBeNull();
    await expect(canvasElement.textContent).toContain(E.hint);
  },
};

/**
 * Without `height`, the window takes the proportion of the photo. Editing the
 * list (upload, remove, reorder) is the SAME item: the window must not go back
 * to the provisional 3/2, which only holds while no photo has loaded.
 */
export const EditingKeepsTheWindow: Story = {
  name: 'Editing keeps the window',
  args: { images: PHOTOS, height: undefined },
  decorators: [() => ({ template: '<div style="width: 720px;"><story /></div>' })],
  play: async ({ canvasElement }) => {
    const area = () => canvasElement.querySelector(`${ROOT}__area`) as HTMLElement;
    await waitFor(() => expect(area().style.aspectRatio).toBe(PORTRAIT_ASPECT_RATIO), {
      timeout: 10000,
    });

    photoTab(canvasElement, 0).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    await waitFor(() => expect(captions(canvasElement)[1]).toBe(CAPTION.front));
    await expect(area().style.aspectRatio).toBe(PORTRAIT_ASPECT_RATIO);

    await userEvent.click(mustHave(canvasElement, E.remove));
    await userEvent.click(mustHave(canvasElement, E.confirm));
    await waitFor(() => expect(photoTabs(canvasElement)).toHaveLength(2));
    await expect(area().style.aspectRatio).toBe(PORTRAIT_ASPECT_RATIO);
  },
};
