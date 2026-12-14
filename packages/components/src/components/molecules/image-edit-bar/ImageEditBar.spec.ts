import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { generateMockData, imageEditBarPortugueseMock } from './ImageEditBar.mock';
import type { ImageEditBarProps } from './ImageEditBar.types';
import {
  filterAcceptedFiles,
  IMAGE_EDIT_LABELS,
  IMAGE_EDIT_LABELS_PT_BR,
} from './ImageEditBar.types';
import ImageEditBar from './ImageEditBar.vue';

const T = IMAGE_EDIT_LABELS;

function mountBar(props: ImageEditBarProps = {}) {
  return mount(ImageEditBar, {
    props: { hasImage: true, ...props },
    attachTo: document.body,
  });
}

const byLabel = (w: ReturnType<typeof mountBar>, label: string) =>
  w.findAll('button').find(b => b.text() === label || b.attributes('aria-label') === label);

function file(name: string, type: string) {
  return new File(['x'], name, { type });
}

describe('filterAcceptedFiles', () => {
  const png = file('a.png', 'image/png');
  const jpg = file('b.jpg', 'image/jpeg');
  const pdf = file('c.pdf', 'application/pdf');

  it('image/* takes any image and refuses the rest', () => {
    expect(filterAcceptedFiles([png, pdf, jpg], 'image/*', true)).toEqual([png, jpg]);
  });

  it('takes an extension and an exact type', () => {
    expect(filterAcceptedFiles([png, pdf], '.pdf', true)).toEqual([pdf]);
    expect(filterAcceptedFiles([png, jpg], 'image/jpeg', true)).toEqual([jpg]);
  });

  it('without multiple, keeps only the first accepted one', () => {
    expect(filterAcceptedFiles([pdf, jpg, png], 'image/*', false)).toEqual([jpg]);
  });
});

describe('ImageEditBar', () => {
  it('offers upload, choose existing and remove inside a labelled group', () => {
    const w = mountBar();
    const group = w.find('[role="group"]');
    expect(group.attributes('aria-label')).toBe(T.group);
    expect(byLabel(w, T.upload)).toBeDefined();
    expect(byLabel(w, T.chooseExisting)).toBeDefined();
    expect(byLabel(w, T.remove)).toBeDefined();
  });

  it('upload opens the native picker, which takes several images', async () => {
    const w = mountBar();
    const input = w.find('input[type="file"]');
    expect(input.attributes('accept')).toBe('image/*');
    expect(input.attributes('multiple')).toBeDefined();

    let clicked = false;
    (input.element as HTMLInputElement).click = () => {
      clicked = true;
    };
    await byLabel(w, T.upload)?.trigger('click');
    expect(clicked).toBe(true);
  });

  it('the chosen file goes out in upload-files, with the origin "picker", and the input is cleared', async () => {
    const w = mountBar();
    const input = w.find('input[type="file"]').element as HTMLInputElement;
    const photo = file('photo.png', 'image/png');
    Object.defineProperty(input, 'files', { value: [photo], configurable: true });
    await w.find('input[type="file"]').trigger('change');

    expect(w.emitted('upload-files')).toEqual([[[photo], 'picker']]);
    expect(input.value).toBe('');
  });

  it('choose existing only asks whoever uses the bar', async () => {
    const w = mountBar();
    await byLabel(w, T.chooseExisting)?.trigger('click');
    expect(w.emitted('choose-existing')).toHaveLength(1);
  });

  it('remove asks for confirmation before emitting, and the focus goes to cancel', async () => {
    const w = mountBar();
    await byLabel(w, T.remove)?.trigger('click');
    await nextTick();

    expect(w.emitted('remove')).toBeUndefined();
    const dialog = w.find('[role="alertdialog"]');
    expect(dialog.exists()).toBe(true);
    expect(dialog.text()).toContain(T.confirmRemovalTitle);
    expect(dialog.text()).toContain(T.confirmRemovalDetail);
    expect(document.activeElement?.textContent?.trim()).toBe(T.cancel);

    await byLabel(w, T.confirm)?.trigger('click');
    expect(w.emitted('remove')).toHaveLength(1);
    expect(w.find('[role="alertdialog"]').exists()).toBe(false);
  });

  it('cancel (or Esc) closes the confirmation without removing', async () => {
    const w = mountBar();
    await byLabel(w, T.remove)?.trigger('click');
    await byLabel(w, T.cancel)?.trigger('click');
    expect(w.find('[role="alertdialog"]').exists()).toBe(false);

    await byLabel(w, T.remove)?.trigger('click');
    await w.find('[role="alertdialog"]').trigger('keydown', { key: 'Escape' });
    expect(w.find('[role="alertdialog"]').exists()).toBe(false);
    expect(w.emitted('remove')).toBeUndefined();
  });

  it('move before/after emits the step, and only shows when there is somewhere to go', async () => {
    const w = mountBar({ canMoveBefore: false, canMoveAfter: true });
    expect(byLabel(w, T.moveBefore)).toBeUndefined();
    await byLabel(w, T.moveAfter)?.trigger('click');
    expect(w.emitted('move')).toEqual([[1]]);

    await w.setProps({ canMoveBefore: true });
    await byLabel(w, T.moveBefore)?.trigger('click');
    expect(w.emitted('move')).toEqual([[1], [-1]]);
  });

  it('with no image in focus there is no remove nor move', () => {
    const w = mountBar({ hasImage: false, canMoveBefore: true, canMoveAfter: true });
    expect(byLabel(w, T.remove)).toBeUndefined();
    expect(byLabel(w, T.moveBefore)).toBeUndefined();
    expect(byLabel(w, T.upload)).toBeDefined();
  });

  it('single image: with an image, upload becomes replace and the picker takes one file only', () => {
    const w = mountBar({ multiple: false });
    expect(byLabel(w, T.replace)).toBeDefined();
    expect(byLabel(w, T.upload)).toBeUndefined();
    expect(w.find('input[type="file"]').attributes('multiple')).toBeUndefined();
  });

  it('each denied permission hides its action', () => {
    const w = mountBar({
      permissions: { upload: false, chooseExisting: false, remove: false, reorder: false },
      canMoveBefore: true,
      canMoveAfter: true,
    });
    expect(w.findAll('button')).toHaveLength(0);
    expect(w.find('input[type="file"]').exists()).toBe(false);
  });

  it('the drag and paste hint goes along with upload', () => {
    expect(mountBar().text()).toContain(T.hint);
    expect(mountBar({ permissions: { upload: false } }).text()).not.toContain(T.hint);
  });

  it('takes its texts from labels, and keeps the English defaults for the ones it is not given', () => {
    const portuguese = mount(ImageEditBar, { props: imageEditBarPortugueseMock });
    expect(portuguese.find('[role="group"]').attributes('aria-label')).toBe(
      IMAGE_EDIT_LABELS_PT_BR.group
    );
    expect(byLabel(portuguese, IMAGE_EDIT_LABELS_PT_BR.upload)).toBeDefined();
    expect(byLabel(portuguese, IMAGE_EDIT_LABELS_PT_BR.moveBefore)).toBeDefined();

    const partial = mount(ImageEditBar, {
      props: { ...generateMockData().props, labels: { upload: 'Add picture' } },
    });
    expect(byLabel(partial, 'Add picture')).toBeDefined();
    expect(byLabel(partial, T.remove)).toBeDefined();
  });
});
