import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { SUBJECT_FOCAL_POINT } from '../../atoms/focal-image/FocalImage.mock';
import type { ImageVariantsViewerProps } from './ImageVariantsViewer.types';
import { COPIED_DURATION_MS } from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

// The conversion itself belongs to the utility and has its own test
// (`src/utils/copy-image`). Here only what the organism does matters: calling
// it with the right image and giving a visible sign that it copied.
const copy = vi.hoisted(() => vi.fn());
vi.mock('../../../utils/copy-image', () => ({
  copyImageAsPng: copy,
  ClipboardUnavailableError: class extends Error {},
}));

const SRC_1 = '/pictures/scene-001.jpg';
const SRC_2 = '/pictures/scene-002.jpg';

const COPY = 'storytype-image-variants-viewer__copy';

function mountViewer(props: Partial<ImageVariantsViewerProps> = {}) {
  return mount(ImageVariantsViewer, {
    props: {
      images: [{ id: 'img-1', src: SRC_1, focalPoint: { ...SUBJECT_FOCAL_POINT } }],
      label: 'Lot 42',
      ...props,
    },
  });
}

const button = (w: ReturnType<typeof mountViewer>) => w.find(`.${COPY}`);

beforeEach(() => {
  vi.useFakeTimers();
  copy.mockReset();
  copy.mockResolvedValue(undefined);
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ImageVariantsViewer — copying the image', () => {
  it('offers the copy action in the chrome', () => {
    expect(button(mountViewer()).exists()).toBe(true);
  });

  it('copies the FILE of the image in focus, not the crop on screen', async () => {
    const wrapper = mountViewer();
    await button(wrapper).trigger('click');

    expect(copy).toHaveBeenCalledTimes(1);
    expect(copy).toHaveBeenCalledWith(SRC_1);
  });

  it('with several images, copies the one in focus', async () => {
    const wrapper = mountViewer({
      images: [
        { id: 'img-1', src: SRC_1 },
        { id: 'img-2', src: SRC_2 },
      ],
      index: 1,
    });

    await button(wrapper).trigger('click');

    expect(copy).toHaveBeenCalledWith(SRC_2);
  });

  it('confirms visually that it copied, and the confirmation goes away on its own', async () => {
    const wrapper = mountViewer();
    expect(button(wrapper).classes()).not.toContain(`${COPY}--copied`);

    await button(wrapper).trigger('click');
    await nextTick();

    // Without the visible sign the person clicks again, thinking it did not take.
    expect(button(wrapper).classes()).toContain(`${COPY}--copied`);

    vi.advanceTimersByTime(COPIED_DURATION_MS + 50);
    await nextTick();

    expect(button(wrapper).classes()).not.toContain(`${COPY}--copied`);
  });

  it('does not fake success when the copy fails', async () => {
    copy.mockRejectedValue(new Error('refused'));
    const wrapper = mountViewer();

    await button(wrapper).trigger('click');
    await nextTick();

    expect(button(wrapper).classes()).not.toContain(`${COPY}--copied`);
    expect(button(wrapper).classes()).toContain(`${COPY}--error`);
  });

  it('tells whoever uses the component the outcome, so the host reacts as it wishes', async () => {
    const wrapper = mountViewer();
    await button(wrapper).trigger('click');
    await nextTick();

    expect(wrapper.emitted('copied')).toHaveLength(1);
    expect(wrapper.emitted('copied')?.[0]).toEqual(['img-1']);
  });
});
