import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { evidenceTrailCompactMock, generateMockData } from './EvidenceTrail.mock';
import EvidenceTrail from './EvidenceTrail.vue';

/**
 * EvidenceTrail — the captures of a story, one per station, over the rail
 * of its use case.
 *
 * Objective: read what a story guarantees at every station at once, at the
 * same moment, by hovering the story; a click opens the capture.
 */
const meta: Meta<typeof EvidenceTrail> = {
  title: '02 - Molecules/EvidenceTrail',
  component: EvidenceTrail,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Placed `fixed` from the rectangles it receives: `centers` (the station markers), ' +
          '`container` (the use case card) and `row` (the story). Aligned with the stations, or a ' +
          'grid of `compactWidth` captures when the step minus 10px is under `compactThreshold`. ' +
          'Right above the row (2px overlap), or below it without room. `open` gives the station; ' +
          '`enter` / `leave` let the consumer delay the hiding. Hidden on touch screens.',
      },
    },
  },
  decorators: [() => ({ template: '<div style="height: 560px"><story /></div>' })],
  args: { ...generateMockData().props, onOpen: fn(), onEnter: fn(), onLeave: fn() },
} satisfies Meta<typeof EvidenceTrail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trail = canvas.getByRole('region');
    await expect(trail).toBeVisible();
    await expect(trail.getBoundingClientRect().bottom).toBeLessThanOrEqual(args.row.top + 2);
    await userEvent.hover(trail);
    await expect(args.onEnter).toHaveBeenCalled();
    await userEvent.click(canvas.getAllByRole('button')[1] as HTMLElement);
    await expect(args.onOpen).toHaveBeenCalledWith(2);
    await userEvent.unhover(trail);
    await expect(args.onLeave).toHaveBeenCalled();
  },
};

export const Compact: Story = {
  args: { ...evidenceTrailCompactMock },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region')).toHaveClass(
      'storytype-evidence-trail--compact'
    );
  },
};

/** No room above the row: the trail goes below it. */
export const BelowTheRow: Story = {
  args: { row: { left: 40, top: 20, width: 1100, bottom: 46 } },
  play: async ({ canvasElement }) => {
    const trail = within(canvasElement).getByRole('region');
    await expect(trail.getBoundingClientRect().top).toBeGreaterThanOrEqual(44);
  },
};

export const Hidden: Story = {
  args: { visible: false },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('region')).toBeNull();
  },
};
