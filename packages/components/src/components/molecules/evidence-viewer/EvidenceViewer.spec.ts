import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { evidenceViewerMock } from './EvidenceViewer.mock';
import EvidenceViewer from './EvidenceViewer.vue';

const mountViewer = (props = {}) =>
  mount(EvidenceViewer, { props: { ...evidenceViewerMock, ...props }, attachTo: document.body });

let wrapper: ReturnType<typeof mountViewer> | undefined;

// The image viewer inside measures itself; the test DOM has nothing to observe.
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
  wrapper?.unmount();
  vi.unstubAllGlobals();
});

describe('EvidenceViewer', () => {
  it('shows the capture with its station, caption and source', () => {
    wrapper = mountViewer();
    expect(wrapper.find('[role="dialog"]').attributes('aria-modal')).toBe('true');
    expect(wrapper.find('strong').text()).toBe('2. In the code contract · HU-AD-01');
    expect(wrapper.find('figcaption').text()).toContain(
      'In the code contract: what HU-AD-01 guarantees'
    );
    expect(wrapper.find('.storytype-evidence-viewer__source').text()).toBe(
      'Source: samples/HU-AD-01/2 · made on 2026-12-08, on commit a1b2c3d'
    );
    expect(wrapper.find('img').attributes('alt')).toContain('2. In the code contract, HU-AD-01:');
  });

  it('gives the captures to the image viewer as one collection, each with what matters in it', () => {
    wrapper = mountViewer();
    const viewer = wrapper.findComponent({ name: 'ImageVariantsViewer' });
    expect(viewer.props('index')).toBe(1);
    expect(viewer.props('images')).toHaveLength(5);
    expect(viewer.props('images')[1]).toMatchObject({
      id: 'HU-AD-01-2',
      src: evidenceViewerMock.evidences[1]?.src,
      label: '2. In the code contract',
      caption: '2. In the code contract',
      focalPoint: { x: 0.3, y: 0.3, radius: 0.3 },
    });
  });

  it('follows the image viewer when the capture is chosen in it', async () => {
    wrapper = mountViewer({ index: 0 });
    wrapper.findComponent({ name: 'ImageVariantsViewer' }).vm.$emit('update:index', 3);
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:index')).toEqual([[3]]);
  });

  it('takes the layout, the variants and the texts of the image viewer', () => {
    wrapper = mountViewer({
      layout: 'gallery',
      variants: [{ id: 'original', framing: 'whole' }],
      imageViewerLabels: { fullscreen: 'Tela cheia' },
    });
    const viewer = wrapper.findComponent({ name: 'ImageVariantsViewer' });
    expect(viewer.props('layout')).toBe('gallery');
    expect(viewer.props('variants')).toEqual([{ id: 'original', framing: 'whole' }]);
    expect(viewer.props('labels')).toMatchObject({ fullscreen: 'Tela cheia' });
  });

  it('puts the focus on the close button', async () => {
    wrapper = mountViewer();
    await new Promise(resolve => setTimeout(resolve));
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close (Esc)');
  });

  it('moves with the arrows and the keys, and hides the arrow at the ends', async () => {
    wrapper = mountViewer({ index: 0 });
    const viewer = wrapper;
    await viewer.setProps({ 'onUpdate:index': (index: number) => viewer.setProps({ index }) });
    expect(
      viewer.find('.storytype-evidence-viewer__arrow--previous').attributes('disabled')
    ).toBeDefined();
    await viewer.find('.storytype-evidence-viewer__arrow--next').trigger('click');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await viewer.vm.$nextTick();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await viewer.vm.$nextTick();
    expect(viewer.emitted('update:index')).toEqual([[1], [2], [1]]);
    await viewer.setProps({ index: 4 });
    expect(
      viewer.find('.storytype-evidence-viewer__arrow--next').attributes('disabled')
    ).toBeDefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(viewer.emitted('update:index')).toHaveLength(3);
  });

  it('closes on Esc, on the close button and on the backdrop, not on the figure', async () => {
    // Controlled: the open state stays with the test, which only reads the events.
    wrapper = mountViewer({ 'onUpdate:open': () => undefined });
    await wrapper.find('figure').trigger('click');
    expect(wrapper.emitted('update:open')).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.find('.storytype-evidence-viewer__close').trigger('click');
    await wrapper.find('[role="dialog"]').trigger('click');
    expect(wrapper.emitted('update:open')).toEqual([[false], [false], [false]]);
  });

  it('renders nothing when closed and speaks the language passed', () => {
    wrapper = mountViewer({ open: false });
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    wrapper.unmount();
    wrapper = mountViewer({ labels: USE_CASE_LABELS_PT_BR });
    expect(wrapper.find('.storytype-evidence-viewer__close').attributes('title')).toBe(
      'Fechar (Esc)'
    );
  });
});
