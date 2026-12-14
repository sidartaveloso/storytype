import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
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
          'A dark overlay with the capture, its station, caption and source. ‹ › move between the ' +
          'captures (hidden at the ends), × closes; Esc closes, ← and → move, a click on the ' +
          'backdrop closes. The focus goes to × on open. `v-model:open` and `v-model:index`. The ' +
          'captures of the story go to `ImageVariantsViewer` as one collection, so its layouts, ' +
          'its variants framed on the `focalPoint` of each capture, its zoom, its filters, the ' +
          'full screen and the copy are all there. It opens with the strips at the side ' +
          '(`layout`), and takes `variants` and `imageViewerLabels`.',
      },
      story: { inline: false, iframeHeight: 560 },
    },
  },
  args: { ...generateMockData().props, 'onUpdate:open': fn(), 'onUpdate:index': fn() },
} satisfies Meta<typeof EvidenceViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('dialog')).toHaveTextContent(
      '2. In the code contract · HU-AD-01'
    );
    await expect(canvas.getByRole('button', { name: 'Close (Esc)' })).toHaveFocus();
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
    await expect(canvas.getByRole('dialog')).toHaveTextContent('1. Specified · HU-AD-01');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('dialog')).toHaveTextContent(
      '2. In the code contract · HU-AD-01'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Previous station (←)' }));
    await expect(canvas.getByRole('dialog')).toHaveTextContent('1. Specified · HU-AD-01');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(opener).toHaveFocus();
  },
};

/**
 * Variants — each capture has the variants of the image viewer, framed on what
 * matters in it (its `focalPoint`): the detail goes into the text of the capture.
 */
export const Variants: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const level = () =>
      canvasElement.querySelector('.storytype-image-variants-viewer__zoom-level')?.textContent;
    await expect(level()).toBe('100%');
    await userEvent.click(canvas.getByRole('tab', { name: 'Variant Detail' }));
    await waitFor(() => expect(level()).not.toBe('100%'));
  },
};

/** The strip of the image viewer walks the stations too, and the caption follows. */
export const ChosenInTheStrip: Story = {
  name: 'Chosen in the strip',
  render: args => ({
    components: { EvidenceViewer },
    setup: () => ({ args, index: ref(0) }),
    template: '<EvidenceViewer v-bind="args" v-model:index="index" />',
  }),
  args: { ...evidenceViewerMock, index: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('dialog')).toHaveTextContent('1. Specified · HU-AD-01');
    await userEvent.click(canvas.getByRole('tab', { name: 'Image 4' }));
    await expect(canvasElement.querySelector('figcaption')).toHaveTextContent(
      '4. On the server · HU-AD-01'
    );
  },
};

/** Opened as a gallery: every variant of the capture at once, to compare. */
export const Gallery: Story = {
  args: { layout: 'gallery' },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll('.storytype-image-variants-viewer__cell').length
    ).toBe(4);
  },
};
