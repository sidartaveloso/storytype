import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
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
          'backdrop closes. The focus goes to × on open. `v-model:open` and `v-model:index`.',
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
      '2. In the code contract · HU-HD-01'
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
    const opener = canvas.getByRole('button', { name: 'See the evidence of HU-HD-01' });
    await userEvent.click(opener);
    await expect(canvas.getByRole('dialog')).toHaveTextContent('1. Specified · HU-HD-01');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('dialog')).toHaveTextContent(
      '2. In the code contract · HU-HD-01'
    );
    await userEvent.click(canvas.getByRole('button', { name: 'Previous station (←)' }));
    await expect(canvas.getByRole('dialog')).toHaveTextContent('1. Specified · HU-HD-01');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(opener).toHaveFocus();
  },
};
