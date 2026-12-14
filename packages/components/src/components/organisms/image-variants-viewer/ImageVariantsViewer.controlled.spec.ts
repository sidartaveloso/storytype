/**
 * The CONTROL contract of the organism: state as v-model and injectable texts.
 * `ImageVariantsViewer.spec.ts` covers the visual behaviour and the
 * notification emits; here only what the parent needs to observe and RESTORE.
 */
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { SUBJECT_FOCAL_POINT } from '../../atoms/focal-image/FocalImage.mock';
import type { ImageVariantsViewerProps } from './ImageVariantsViewer.types';
import { DEFAULT_VARIANTS, IMAGE_VIEWER_LABELS, ZOOM_MIN } from './ImageVariantsViewer.types';
import ImageVariantsViewer from './ImageVariantsViewer.vue';

const SRC = '/pictures/scene-001.jpg';

const T = IMAGE_VIEWER_LABELS;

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
    props: {
      images: [{ id: 'img-1', src: SRC, focalPoint: { ...SUBJECT_FOCAL_POINT } }],
      ...props,
    },
  });
}

type Viewer = ReturnType<typeof mountViewer>;

/** Accessible labels of the controls — the header is icon only (by design) */
function accessibleLabels(wrapper: Viewer) {
  return wrapper.findAll('[aria-label]').map(el => el.attributes('aria-label'));
}

/** Clicks the thumbnail of the variant, found by its accessible label. */
async function clickVariant(wrapper: Viewer, variant: string) {
  const target = wrapper
    .findAll('button')
    .find(b => b.attributes('aria-label') === `${T.variantPrefix} ${variant}`);
  if (!target) throw new Error(`no thumbnail for the variant "${variant}"`);

  await target.trigger('click');
  await nextTick();
}

describe('ImageVariantsViewer — controlled state', () => {
  describe('v-model:variant', () => {
    it('starts from the prop instead of the default', () => {
      const wrapper = mountViewer({ variant: 'detail' });

      expect(
        wrapper.find(`[aria-selected="true"][aria-label*="${T.variants.detail}"]`).exists()
      ).toBe(true);
    });

    it('emits update:variant when a thumbnail is clicked', async () => {
      const wrapper = mountViewer();

      await clickVariant(wrapper, 'Context');

      expect(wrapper.emitted('update:variant')?.at(-1)).toEqual(['context']);
    });

    it('reacts to the prop changing from outside', async () => {
      const wrapper = mountViewer({ variant: 'original' });

      await wrapper.setProps({ variant: 'contrast' });

      // the label of this variant is "High contrast" (by design)
      expect(wrapper.find('[aria-selected="true"][aria-label*="High contrast"]').exists()).toBe(
        true
      );
    });

    it('keeps the plain notification emit', async () => {
      const wrapper = mountViewer();

      await clickVariant(wrapper, 'Detail');

      expect(wrapper.emitted('variant')?.at(-1)).toEqual(['detail']);
    });
  });

  describe('v-model:zoom', () => {
    it('starts from the prop', () => {
      const wrapper = mountViewer({ zoom: 250 });

      expect(wrapper.text()).toContain('250%');
    });

    it('reacts to the prop changing from outside', async () => {
      const wrapper = mountViewer({ zoom: 100 });

      await wrapper.setProps({ zoom: 300 });

      expect(wrapper.text()).toContain('300%');
    });

    it('emits update:zoom when the variant derives a new zoom', async () => {
      const wrapper = mountViewer();

      await clickVariant(wrapper, 'Detail');

      expect(wrapper.emitted('update:zoom')).toBeTruthy();
    });
  });

  describe('v-model:filter', () => {
    it('starts from the prop', () => {
      const wrapper = mountViewer({ filter: 'grayscale' });

      expect(
        wrapper.find(`[aria-pressed="true"][aria-label*="${T.filters.grayscale}"]`).exists()
      ).toBe(true);
    });

    it('emits update:filter when the variant overwrites the filter', async () => {
      // selecting the `contrast` variant forces filter='contrast' as a side
      // effect — without this emit the parent keeps a state that is not the
      // one on screen.
      const wrapper = mountViewer({ filter: 'grayscale' });

      await clickVariant(wrapper, 'High contrast');

      expect(wrapper.emitted('update:filter')?.at(-1)).toEqual(['contrast']);
    });
  });

  describe('restore()', () => {
    it('emits the update of everything it resets, not only the visual state', async () => {
      const wrapper = mountViewer();
      await clickVariant(wrapper, 'Detail');

      const restore = wrapper.findAll('button').find(b => b.attributes('aria-label') === T.restore);
      if (!restore) throw new Error('no restore button');
      await restore.trigger('click');
      await nextTick();

      expect(wrapper.emitted('update:variant')?.at(-1)).toEqual(['original']);
      expect(wrapper.emitted('update:zoom')?.at(-1)).toEqual([ZOOM_MIN]);
    });
  });

  describe('injectable texts', () => {
    it('uses the English labels when nothing is passed', () => {
      const wrapper = mountViewer();

      // Restore and Full screen are icon only: the text lives in the accessible label
      expect(accessibleLabels(wrapper)).toEqual(expect.arrayContaining(['Restore', 'Full screen']));
      expect(wrapper.text()).toContain('Original image preserved');
    });

    it('replaces the texts with the ones injected by whoever uses the component', async () => {
      const wrapper = mountViewer({
        labels: {
          restore: 'Reset view',
          fullscreen: 'Maximise',
          imagePreserved: 'Source picture untouched',
          variants: {
            original: 'Source',
            context: 'Surroundings',
            detail: 'Close crop',
            contrast: 'Punchy',
          },
        },
      });
      await flushPromises();

      expect(accessibleLabels(wrapper)).toEqual(expect.arrayContaining(['Reset view', 'Maximise']));
      expect(wrapper.text()).toContain('Source picture untouched');
      expect(wrapper.text()).toContain('Close crop');
      expect(accessibleLabels(wrapper)).not.toContain('Full screen');
    });

    it('takes a partial replacement, keeping the rest in English', () => {
      const wrapper = mountViewer({ labels: { restore: 'Reset' } });

      expect(accessibleLabels(wrapper)).toEqual(expect.arrayContaining(['Reset', 'Full screen']));
    });

    it('translates the label of each variant in the thumbnails', () => {
      const wrapper = mountViewer({
        labels: { variants: { detail: 'Close crop' } },
      });

      expect(wrapper.text()).toContain('Close crop');
      expect(DEFAULT_VARIANTS.map(v => v.id)).toContain('detail');
    });
  });
});
