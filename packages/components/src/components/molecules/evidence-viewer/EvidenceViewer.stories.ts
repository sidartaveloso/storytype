import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  DEFAULT_VARIANTS,
  IMAGE_VIEWER_LABELS_PT_BR,
} from '../../organisms/image-variants-viewer/ImageVariantsViewer.types';
import { evidenceViewerMock, generateMockData } from './EvidenceViewer.mock';
import EvidenceViewer from './EvidenceViewer.vue';

/**
 * EvidenceViewer — a capture of a story, enlarged over the whole screen.
 *
 * Objective: read a capture of the evidence trail in full, with where it
 * came from, and walk to the captures of the other stations.
 */
const meta: Meta<typeof EvidenceViewer> = {
  title: '02 - Molecules/EvidenceViewer',
  component: EvidenceViewer,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A dark overlay around one `ImageVariantsViewer`, which gets the captures of the ' +
          'story as its collection, one image per station: the strip walks them, the header ' +
          'says the caption, the story and the source of the one in view, ' +
          'the layouts, the zoom, the filters, the full screen and the copy are the image ' +
          "viewer's. × and Esc close, a click on the backdrop closes, and the focus goes to × " +
          'on open. `v-model:open` and `v-model:index`; `layout` (it opens with the strip at ' +
          'the side), `variants` (none by default) and `imageViewerLabels` go to the image viewer.',
      },
      story: { inline: false, iframeHeight: 560 },
    },
  },
  args: { ...generateMockData().props, 'onUpdate:open': fn(), 'onUpdate:index': fn() },
} satisfies Meta<typeof EvidenceViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

const ROOT = 'storytype-image-variants-viewer';

const imageTab = (canvasElement: HTMLElement, position: number): HTMLElement => {
  const tab = canvasElement.querySelectorAll<HTMLElement>(`.${ROOT}__strip--images [role="tab"]`)[
    position - 1
  ];
  if (!tab) throw new Error(`No capture ${position} in the strip`);
  return tab;
};

/** The second capture of the story, with the strip of captures. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('dialog')).toHaveAccessibleName(
      '2. In the code contract · HU-AD-01'
    );
    await expect(canvas.getByRole('button', { name: 'Close (Esc)' })).toHaveFocus();
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent(
      'In the code contract: what HU-AD-01 guarantees, seen from here.'
    );
    await expect(canvasElement.querySelector(`.${ROOT}__header`)).toHaveTextContent(
      'Source: samples/HU-AD-01/2'
    );
    await expect(
      canvasElement.querySelectorAll(`.${ROOT}__strip--images [role="tab"]`)
    ).toHaveLength(5);
  },
};

/** Opened from a button, as the page does; the models are kept by the consumer. */
export const Interactive: Story = {
  render: args => ({
    components: { EvidenceViewer },
    setup: () => ({ args, open: ref(false), index: ref(0) }),
    template: `<div style="padding: 16px">
      <button type="button" @click="open = true">See the evidence of {{ args.storyId }}</button>
      <EvidenceViewer v-bind="args" v-model:open="open" v-model:index="index" />
    </div>`,
  }),
  args: { ...evidenceViewerMock, open: undefined, index: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'See the evidence of HU-AD-01' });
    await userEvent.click(opener);
    await expect(canvas.getByRole('dialog')).toHaveAccessibleName('1. Specified · HU-AD-01');
    // The strip of the image viewer walks the stations; the header follows.
    await userEvent.click(imageTab(canvasElement, 4));
    await expect(canvas.getByRole('dialog')).toHaveAccessibleName('4. On the server · HU-AD-01');
    await expect(canvasElement.querySelector(`.${ROOT}__header`)).toHaveTextContent(
      'Source: samples/HU-AD-01/4'
    );
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(opener).toHaveFocus();
  },
};

/** No variants: the capture is read whole; no strip of variants, no gallery to pick. */
export const WithoutVariants: Story = {
  name: 'Without variants',
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(`.${ROOT}__strip--variants`)).toBeNull();
    await expect(canvasElement.querySelector('[data-layout="gallery"]')).toBeNull();
  },
};

/**
 * With variants — whoever wants them passes them (here, `DEFAULT_VARIANTS`, the
 * ones of the image viewer), framed on what matters in the capture (its `focalPoint`).
 */
export const WithVariants: Story = {
  name: 'With variants',
  args: { variants: DEFAULT_VARIANTS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const level = () => canvasElement.querySelector(`.${ROOT}__zoom-level`)?.textContent;
    await expect(level()).toBe('100%');
    await userEvent.click(canvas.getByRole('tab', { name: 'Variant Detail' }));
    await waitFor(() => expect(level()).not.toBe('100%'));
  },
};

/** Every text in Brazilian Portuguese: the ones of the view and the ones of the image viewer. */
export const Portuguese: Story = {
  args: { labels: USE_CASE_LABELS_PT_BR, imageViewerLabels: IMAGE_VIEWER_LABELS_PT_BR },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Fechar (Esc)' })).toHaveFocus();
    await expect(canvasElement.querySelector(`.${ROOT}__header`)).toHaveTextContent('2 de 5');
  },
};
