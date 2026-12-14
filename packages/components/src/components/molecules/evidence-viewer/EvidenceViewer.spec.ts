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
  const viewerOf = (w: NonNullable<typeof wrapper>) =>
    w.findComponent({ name: 'ImageVariantsViewer' });

  it('is a dialog named after the capture in view', () => {
    wrapper = mountViewer();
    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.attributes('aria-modal')).toBe('true');
    expect(dialog.attributes('aria-label')).toBe('2. In the code contract · HU-AD-01');
  });

  it('gives the captures to the image viewer as one collection, each with what matters in it', () => {
    wrapper = mountViewer();
    const viewer = viewerOf(wrapper);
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

  it('shows the caption, the story and the source of the capture in the header of the image viewer', () => {
    wrapper = mountViewer();
    const header = wrapper.find('.storytype-image-variants-viewer__header');
    expect(header.find('h3').text()).toBe(
      'In the code contract: what HU-AD-01 guarantees, seen from here.'
    );
    expect(header.text()).toContain('2 of 5');
    expect(header.text()).toContain('2. In the code contract');
    expect(header.findAll('.storytype-image-variants-viewer__tag').map(tag => tag.text())).toEqual([
      'HU-AD-01',
      'Source: samples/HU-AD-01/2 · made on 2026-12-08, on commit a1b2c3d',
    ]);
  });

  it('draws nothing of its own around the image viewer but the close button', () => {
    wrapper = mountViewer();
    const own = Array.from(wrapper.find('[role="dialog"]').element.children).map(
      child => child.className.split(' ')[0]
    );
    expect(own).toEqual(['storytype-image-variants-viewer', 'storytype-evidence-viewer__close']);
  });

  it('follows the image viewer when the capture is chosen in it', async () => {
    wrapper = mountViewer({ index: 0 });
    const viewer = wrapper;
    await viewer.setProps({ 'onUpdate:index': (index: number) => viewer.setProps({ index }) });
    viewerOf(viewer).vm.$emit('update:index', 3);
    await viewer.vm.$nextTick();
    expect(viewer.emitted('update:index')).toEqual([[3]]);
    expect(viewer.find('[role="dialog"]').attributes('aria-label')).toBe(
      '4. On the server · HU-AD-01'
    );
  });

  it('takes the layout, the variants and the texts of the image viewer', () => {
    wrapper = mountViewer({
      layout: 'gallery',
      variants: [{ id: 'original', framing: 'whole' }],
      imageViewerLabels: { fullscreen: 'Tela cheia' },
    });
    const viewer = viewerOf(wrapper);
    expect(viewer.props('layout')).toBe('gallery');
    expect(viewer.props('variants')).toEqual([{ id: 'original', framing: 'whole' }]);
    expect(viewer.props('labels')).toEqual({ fullscreen: 'Tela cheia' });
    wrapper.unmount();
    wrapper = mountViewer();
    expect(viewerOf(wrapper).props('layout')).toBe('focus-side');
    expect(viewerOf(wrapper).props('variants')).toBe(false);
  });

  it('puts the focus on the close button', async () => {
    wrapper = mountViewer();
    await new Promise(resolve => setTimeout(resolve));
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Close (Esc)');
  });

  it('closes on Esc, on the close button and on the backdrop, not on the image viewer', async () => {
    // Controlled: the open state stays with the test, which only reads the events.
    wrapper = mountViewer({ 'onUpdate:open': () => undefined });
    await wrapper.find('.storytype-image-variants-viewer').trigger('click');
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
