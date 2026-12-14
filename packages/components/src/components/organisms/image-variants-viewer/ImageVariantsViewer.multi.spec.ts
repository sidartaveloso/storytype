/**
 * Multiplicity BETWEEN images: the same piece serves one picture and a
 * collection. The VARIANTS remain presets of the SAME src — never a second
 * image, never a re-encode; what this file covers is the strip of images, the
 * swap and what survives it.
 */
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { SUBJECT_FOCAL_POINT } from '../../atoms/focal-image/FocalImage.mock';
import FocalImage from '../../atoms/focal-image/FocalImage.vue';
import { SCENE_COLLECTION_MOCK } from './ImageVariantsViewer.mock';
import type { ImageVariantsViewerProps, ViewerImage } from './ImageVariantsViewer.types';
import { IMAGE_VIEWER_LABELS, SWAP_MAX_WAIT_MS, ZOOM_MIN } from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

const ROOT = 'storytype-image-variants-viewer';

const T = IMAGE_VIEWER_LABELS;

const P1: ViewerImage = {
  id: 'p1',
  src: '/pictures/1.jpg',
  focalPoint: { ...SUBJECT_FOCAL_POINT },
};
const P2: ViewerImage = {
  id: 'p2',
  src: '/pictures/2.jpg',
  focalPoint: { x: 0.3, y: 0.3, radius: 0.1 },
};
const P3: ViewerImage = { id: 'p3', src: '/pictures/3.jpg' };
const P4: ViewerImage = { id: 'p4', src: '/pictures/4.jpg', thumbnail: '/pictures/4-thumb.jpg' };

const FOUR: ViewerImage[] = [P1, P2, P3, P4];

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
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mountViewer(props: Partial<ImageVariantsViewerProps> = {}) {
  return mount(ImageVariantsViewer, {
    props: { images: FOUR, ...props },
  });
}

type Viewer = ReturnType<typeof mountViewer>;

function imagesStrip(wrapper: Viewer) {
  return wrapper.find(`.${ROOT}__strip--images`);
}

function variantsStrip(wrapper: Viewer) {
  return wrapper.find(`.${ROOT}__strip--variants`);
}

function imageThumbnails(wrapper: Viewer) {
  return imagesStrip(wrapper).findAll('[role="tab"]');
}

function imageThumbnail(wrapper: Viewer, index: number) {
  const thumbnail = imageThumbnails(wrapper)[index];
  if (!thumbnail) throw new Error(`no thumbnail at the index ${index}`);
  return thumbnail;
}

/**
 * The current layer is the LAST one: during the crossfade the one that leaves
 * stays in the DOM running the leave of the Transition (and in jsdom there is
 * no transitionend to remove it).
 */
function currentLayer(wrapper: Viewer) {
  const layer = wrapper.findAll(`.${ROOT}__layer`).at(-1);
  if (!layer) throw new Error('no layer in the main area');
  return layer;
}

function mainAtom(wrapper: Viewer) {
  return currentLayer(wrapper).findComponent(FocalImage);
}

function mainSrc(wrapper: Viewer) {
  return mainAtom(wrapper).props('image');
}

function shownZoom(wrapper: Viewer) {
  return wrapper.find(`.${ROOT}__zoom-level`).text();
}

function stateText(wrapper: Viewer) {
  return wrapper.find(`.${ROOT}__state`).text();
}

async function clickVariant(wrapper: Viewer, id: string) {
  await variantsStrip(wrapper).find(`[data-id="${id}"]`).trigger('click');
  await nextTick();
}

describe('SCENE_COLLECTION_MOCK', () => {
  const STORYBOOK_ORIGIN = 'http://storybook.invalid';

  function fetchesOutsideStorybook(source: string) {
    const url = new URL(source, STORYBOOK_ORIGIN);
    return /^https?:$/.test(url.protocol) && url.origin !== STORYBOOK_ORIGIN;
  }

  it('no picture or thumbnail depends on an outside service to load', () => {
    const sources = SCENE_COLLECTION_MOCK.flatMap(({ thumbnail, src }) => [src, thumbnail]).filter(
      source => source !== undefined
    );

    expect(sources.filter(fetchesOutsideStorybook)).toEqual([]);
  });

  it('exercises the optimised thumbnail: at least one picture has a thumbnail different from its src', () => {
    expect(
      SCENE_COLLECTION_MOCK.some(
        ({ thumbnail, src }) => thumbnail !== undefined && thumbnail !== src
      )
    ).toBe(true);
  });
});

describe('ImageVariantsViewer — strip of images', () => {
  it('with a single image the strip does not exist: it is the plain viewer', () => {
    const wrapper = mountViewer({ images: [P1] });

    expect(imagesStrip(wrapper).exists()).toBe(false);
    expect(variantsStrip(wrapper).exists()).toBe(true);
    expect(wrapper.find(`.${ROOT}__counter`).exists()).toBe(false);
  });

  it('with several, the strip lists all of them and the header counts "2 of 4"', async () => {
    const wrapper = mountViewer({ index: 1 });
    await nextTick();

    expect(imageThumbnails(wrapper)).toHaveLength(4);
    expect(wrapper.find(`.${ROOT}__counter`).text()).toBe('2 of 4');
  });

  it('the thumbnail uses the optimised version when there is one, otherwise the src itself', () => {
    const wrapper = mountViewer();
    // [0] is the main image; the next 4 are the thumbnails of the strip
    const thumbnails = wrapper.findAllComponents(FocalImage).slice(1, 5);

    expect(thumbnails.map(atom => atom.props('image'))).toEqual([
      '/pictures/1.jpg',
      '/pictures/2.jpg',
      '/pictures/3.jpg',
      '/pictures/4-thumb.jpg',
    ]);
  });

  it('clicking a thumbnail swaps the main image and tells the parent', async () => {
    const wrapper = mountViewer();

    await imageThumbnail(wrapper, 2).trigger('click');
    await nextTick();

    expect(mainSrc(wrapper)).toBe('/pictures/3.jpg');
    expect(wrapper.emitted('update:index')).toEqual([[2]]);
    expect(wrapper.emitted('image')).toEqual([[2]]);
  });

  it('v-model:index: the prop changing from outside swaps the image', async () => {
    const wrapper = mountViewer({ index: 0 });

    await wrapper.setProps({ index: 3 });
    await nextTick();

    expect(mainSrc(wrapper)).toBe('/pictures/4.jpg');
  });

  it('an index out of range clamps to the end instead of making the image vanish', async () => {
    const wrapper = mountViewer({ index: 99 });
    await nextTick();

    expect(mainSrc(wrapper)).toBe('/pictures/4.jpg');
    expect(wrapper.find(`.${ROOT}__counter`).text()).toBe('4 of 4');
  });

  it('the list shrinking pulls the selection along, leaving no orphan index', async () => {
    const wrapper = mountViewer({ index: 3 });
    await nextTick();
    expect(mainSrc(wrapper)).toBe('/pictures/4.jpg');

    // two are left: the selection falls to the last one that exists...
    await wrapper.setProps({ images: FOUR.slice(0, 2) });
    await nextTick();
    expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');

    // ...and growing again does NOT bring the old index back
    await wrapper.setProps({ images: FOUR });
    await nextTick();
    expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');
  });

  it('the label of the selected image takes precedence over the one of the organism', async () => {
    const wrapper = mountViewer({
      label: 'Lot 42',
      images: [P1, { ...P2, label: 'Photo 2' }],
    });

    expect(wrapper.find(`.${ROOT}__label`).text()).toBe('Lot 42');

    await wrapper.setProps({ index: 1 });
    await nextTick();

    expect(wrapper.find(`.${ROOT}__label`).text()).toBe('Photo 2');
  });

  it('the caption of each picture shows under the thumbnail (angle, origin…)', () => {
    const wrapper = mountViewer({
      images: [
        { ...P1, caption: 'Front' },
        { ...P2, caption: 'Left side' },
      ],
    });

    expect(
      imagesStrip(wrapper)
        .findAll('.storytype-thumbnail-strip__item-label')
        .map(label => label.text())
    ).toEqual(['Front', 'Left side']);
  });

  it('with no caption at all, the strip of images has only the thumbnails', () => {
    const wrapper = mountViewer();

    expect(imagesStrip(wrapper).findAll('.storytype-thumbnail-strip__item-label')).toHaveLength(0);
  });

  it('tags become neutral chips in the header', () => {
    const wrapper = mountViewer({ tags: ['Taken with a phone'] });

    expect(wrapper.findAll(`.${ROOT}__tag`).map(tag => tag.text())).toEqual(['Taken with a phone']);
  });
});

describe('ImageVariantsViewer — what survives the swap of image', () => {
  function selectedVariant(wrapper: Viewer) {
    return variantsStrip(wrapper).find('[aria-selected="true"]').attributes('data-id');
  }

  function zoomOnArea(wrapper: Viewer, steps: number) {
    const area = wrapper.find(`.${ROOT}__area`).element;
    for (let i = 0; i < steps; i++) {
      area.dispatchEvent(
        new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, bubbles: true, cancelable: true })
      );
    }
  }

  it('the filter persists between pictures (a treatment of the screen), the variant does not (the camera of the picture)', async () => {
    const wrapper = mountViewer();
    // the variant first: selecting it redefines the filter (`contrast` → contrast, the rest → original)
    await clickVariant(wrapper, 'detail');
    await wrapper.find('[data-filter="grayscale"]').trigger('click');

    await imageThumbnail(wrapper, 1).trigger('click');
    await nextTick();

    expect(wrapper.find('[data-filter="grayscale"]').attributes('aria-pressed')).toBe('true');
    expect(selectedVariant(wrapper)).toBe('original');
  });

  it('by default a new picture opens on the first variant, 100%, the whole image', async () => {
    const wrapper = mountViewer();
    await clickVariant(wrapper, 'detail');
    expect(shownZoom(wrapper)).not.toBe(`${ZOOM_MIN}%`);

    await imageThumbnail(wrapper, 1).trigger('click');
    await nextTick();

    expect(shownZoom(wrapper)).toBe(`${ZOOM_MIN}%`);
    expect(mainAtom(wrapper).props('focalPoint')).toBeUndefined();
    expect(mainAtom(wrapper).props('fit')).toBe('contain');
  });

  it('each picture remembers its own camera: the zoom on 1 does not leak into 2 and comes back on return', async () => {
    const wrapper = mountViewer();
    zoomOnArea(wrapper, 3);
    await nextTick();
    expect(shownZoom(wrapper)).toBe('130%');

    await imageThumbnail(wrapper, 1).trigger('click');
    await nextTick();
    expect(shownZoom(wrapper)).toBe('100%');

    await imageThumbnail(wrapper, 0).trigger('click');
    await nextTick();
    expect(shownZoom(wrapper)).toBe('130%');
  });

  it('the variant is remembered per picture too', async () => {
    const wrapper = mountViewer();
    await clickVariant(wrapper, 'detail');
    const detailZoomOfFirst = shownZoom(wrapper);

    await imageThumbnail(wrapper, 2).trigger('click');
    await nextTick();
    expect(selectedVariant(wrapper)).toBe('original');

    await imageThumbnail(wrapper, 0).trigger('click');
    await nextTick();
    expect(selectedVariant(wrapper)).toBe('detail');
    expect(shownZoom(wrapper)).toBe(detailZoomOfFirst);
  });

  it('with inheritVariant the new picture opens on the current variant, on the preset of ITS focal point', async () => {
    const wrapper = mountViewer({ inheritVariant: true });
    await clickVariant(wrapper, 'detail');
    const zoomOfFirst = shownZoom(wrapper);

    // p2 has a tighter focal point (radius 0.1 → 500%) than p1 (radius 0.16 → 310%)
    await imageThumbnail(wrapper, 1).trigger('click');
    await nextTick();

    expect(selectedVariant(wrapper)).toBe('detail');
    expect(shownZoom(wrapper)).not.toBe(zoomOfFirst);
    expect(mainAtom(wrapper).props('focalPoint')).toMatchObject({
      x: 0.3,
      y: 0.3,
    });
  });

  it('an image with no focal point invents no crop: the variants stay on the whole image', async () => {
    const wrapper = mountViewer({ inheritVariant: true });
    await clickVariant(wrapper, 'detail');
    expect(shownZoom(wrapper)).not.toBe(`${ZOOM_MIN}%`);

    // p3 has no focalPoint: `detail` there would be a 500% zoom on the centre
    await imageThumbnail(wrapper, 2).trigger('click');
    await nextTick();

    expect(shownZoom(wrapper)).toBe(`${ZOOM_MIN}%`);
    const main = mainAtom(wrapper);
    expect(main.props('focalPoint')).toBeUndefined();
    expect(main.props('fit')).toBe('contain');
  });

  it('with no focal point, High contrast still applies the filter (a filter, not a crop)', async () => {
    const wrapper = mountViewer({ images: [P3] });

    await clickVariant(wrapper, 'contrast');

    expect(wrapper.find('[data-filter="contrast"]').attributes('aria-pressed')).toBe('true');
    expect(shownZoom(wrapper)).toBe(`${ZOOM_MIN}%`);
  });

  it('an image with no focal point goes back to 100% on the first variant', async () => {
    const wrapper = mountViewer({ index: 0 });
    await nextTick();

    await imageThumbnail(wrapper, 2).trigger('click'); // p3, with no focalPoint
    await nextTick();

    expect(shownZoom(wrapper)).toBe(`${ZOOM_MIN}%`);
  });
});

describe('ImageVariantsViewer — states with no image', () => {
  it('an empty list shows the notice instead of a mute rectangle', () => {
    const wrapper = mountViewer({ images: [] });

    expect(stateText(wrapper)).toBe(T.noImage);
    expect(wrapper.find(`.${ROOT}__area img`).exists()).toBe(false);
  });

  it('the gallery with no image says so instead of showing four empty boxes', () => {
    const wrapper = mountViewer({ layout: 'gallery', images: [] });

    expect(wrapper.find(`.${ROOT}__gallery`).exists()).toBe(false);
    expect(stateText(wrapper)).toBe(T.noImage);
  });

  it('in a collection the alt of the main image says which image is in focus', async () => {
    const wrapper = mountViewer({ index: 1, title: 'Pictures of the record' });
    await nextTick();

    expect(mainAtom(wrapper).props('alt')).toBe('Pictures of the record — 2 of 4');
  });

  it('loading and error have their own text, injectable like the rest', async () => {
    const wrapper = mountViewer({ images: [{ id: 'p1', loading: true }] });
    expect(stateText(wrapper)).toBe(T.loadingImage);

    await wrapper.setProps({ images: [{ id: 'p1', error: true }] });
    await flushPromises();
    expect(stateText(wrapper)).toBe(T.imageError);

    await wrapper.setProps({
      images: [{ id: 'p2', error: true }],
      labels: { imageError: 'Load failed' },
    });
    await flushPromises();
    expect(stateText(wrapper)).toBe('Load failed');
  });
});

describe('ImageVariantsViewer — navigation in the immersive layout with several images', () => {
  it('the side arrows walk between IMAGES and announce it', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await nextTick();

    const next = wrapper.find(`.${ROOT}__arrow--next`);
    expect(next.attributes('aria-label')).toBe(T.nextImage);

    await next.trigger('click');
    await nextTick();

    expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');
  });

  it('←/→ swap the image and ↑/↓ stay with the variants', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await nextTick();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await nextTick();
    expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await nextTick();
    expect(mainSrc(wrapper)).toBe('/pictures/2.jpg'); // still on the same image
    expect(wrapper.emitted('variant')?.at(-1)).toEqual(['context']);

    wrapper.unmount();
  });

  it('does not hijack the arrows of whoever is typing in a field of the page', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await nextTick();

    const field = document.createElement('input');
    document.body.appendChild(field);
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();

    expect(mainSrc(wrapper)).toBe('/pictures/1.jpg');

    field.remove();
    wrapper.unmount();
  });

  it('with a single image, ←/→ keep walking through the variants', async () => {
    const wrapper = mountViewer({ layout: 'immersive', images: [P1] });
    await nextTick();

    expect(wrapper.find(`.${ROOT}__arrow--next`).attributes('aria-label')).toBe(T.nextVariant);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await nextTick();

    expect(wrapper.emitted('variant')?.at(-1)).toEqual(['context']);

    wrapper.unmount();
  });

  it('with no image there are no arrows: there is nowhere to go', async () => {
    const wrapper = mountViewer({ layout: 'immersive', images: [] });
    await nextTick();

    expect(wrapper.find(`.${ROOT}__arrow--next`).exists()).toBe(false);
    expect(wrapper.find(`.${ROOT}__state`).exists()).toBe(true);
  });

  it('in the immersive layout the strips go away: the chrome is the image and the arrows', async () => {
    const wrapper = mountViewer({ layout: 'immersive' });
    await nextTick();

    expect(imagesStrip(wrapper).exists()).toBe(false);
    expect(variantsStrip(wrapper).exists()).toBe(false);
  });
});

describe('ImageVariantsViewer — gallery with several images', () => {
  it('keeps the strip of images and drops the one of variants (the grid already is them)', async () => {
    const wrapper = mountViewer({ layout: 'gallery' });
    await nextTick();

    expect(imagesStrip(wrapper).exists()).toBe(true);
    expect(variantsStrip(wrapper).exists()).toBe(false);
    expect(wrapper.findAll(`.${ROOT}__cell`)).toHaveLength(4);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Transition between images: the old one stays until the new one is ready
// ─────────────────────────────────────────────────────────────────────────────

describe('ImageVariantsViewer — transition between images', () => {
  /** A controllable `decode()`: jsdom has none, so here the test decides when it resolves */
  function withPendingDecode() {
    const pending: Array<() => void> = [];
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      configurable: true,
      value: () => new Promise<void>(resolve => pending.push(resolve)),
    });
    return {
      pending,
      async resolve(index = 0) {
        const settle = pending[index];
        if (!settle) throw new Error(`no decode pending at the index ${index}`);
        settle();
        await flushPromises();
      },
      restore() {
        delete (HTMLImageElement.prototype as { decode?: unknown }).decode;
      },
    };
  }

  it('the old image stays on screen until the new one is decoded — no skeleton in between', async () => {
    const decode = withPendingDecode();
    try {
      const wrapper = mountViewer();

      await imageThumbnail(wrapper, 1).trigger('click');
      await nextTick();

      // the strip already marks the new one, but the main image is still the old one
      expect(imageThumbnail(wrapper, 1).attributes('aria-selected')).toBe('true');
      expect(mainSrc(wrapper)).toBe('/pictures/1.jpg');

      await decode.resolve();
      expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');
    } finally {
      decode.restore();
    }
  });

  it('the reframing waits for the new image: the zoom of the old one does not jump before the swap', async () => {
    const decode = withPendingDecode();
    try {
      const wrapper = mountViewer();
      await clickVariant(wrapper, 'detail');
      const zoomOfOld = shownZoom(wrapper);

      await imageThumbnail(wrapper, 1).trigger('click');
      await nextTick();
      expect(shownZoom(wrapper)).toBe(zoomOfOld);

      await decode.resolve();
      expect(shownZoom(wrapper)).not.toBe(zoomOfOld);
    } finally {
      decode.restore();
    }
  });

  it('a slow decoding does not hold the swap: past the limit, it swaps anyway', async () => {
    vi.useFakeTimers();
    const decode = withPendingDecode();
    try {
      const wrapper = mountViewer();

      await imageThumbnail(wrapper, 1).trigger('click');
      await nextTick();
      expect(mainSrc(wrapper)).toBe('/pictures/1.jpg');

      vi.advanceTimersByTime(SWAP_MAX_WAIT_MS + 1);
      await nextTick();
      expect(mainSrc(wrapper)).toBe('/pictures/2.jpg');
    } finally {
      decode.restore();
      vi.useRealTimers();
    }
  });

  it('swaps in a row: only the last one wins, even if the previous one decodes later', async () => {
    const decode = withPendingDecode();
    try {
      const wrapper = mountViewer();

      await imageThumbnail(wrapper, 1).trigger('click');
      await nextTick();
      await imageThumbnail(wrapper, 2).trigger('click');
      await nextTick();

      await decode.resolve(0); // p2 arrived late: ignored
      expect(mainSrc(wrapper)).toBe('/pictures/1.jpg');

      await decode.resolve(1);
      expect(mainSrc(wrapper)).toBe('/pictures/3.jpg');
    } finally {
      decode.restore();
    }
  });

  it('the new layer enters hidden and only shows when the atom says it loaded', async () => {
    const wrapper = mountViewer();

    await imageThumbnail(wrapper, 1).trigger('click');
    await nextTick();

    const layer = currentLayer(wrapper);
    expect(layer.classes()).toContain(`${ROOT}__layer--hidden`);

    await layer.find('img').trigger('load');
    expect(layer.classes()).not.toContain(`${ROOT}__layer--hidden`);
  });

  it('preloads the neighbours of the image in focus so the next swap is immediate', async () => {
    const requests: string[] = [];
    vi.stubGlobal(
      'Image',
      class {
        set src(value: string) {
          requests.push(value);
        }
      }
    );

    mountViewer({ index: 1 });
    await nextTick();

    expect(requests).toEqual(expect.arrayContaining(['/pictures/1.jpg', '/pictures/3.jpg']));
    expect(requests).not.toContain('/pictures/4-thumb.jpg'); // the thumbnail already belongs to the strip
  });
});
