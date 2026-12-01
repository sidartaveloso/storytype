import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, within } from 'storybook/test';
import { responsiveOf } from '../../../../.storybook/responsive';
import {
  generateMockData,
  playbackClosedMock,
  playbackFinishedMock,
  playbackPausedMock,
  playbackPlayingMock,
  playbackPortugueseMock,
} from './PlaybackControls.mock';
import { PLAYBACK_STATES } from './PlaybackControls.types';
import PlaybackControls from './PlaybackControls.vue';

/**
 * PlaybackControls — start, pause, resume, replay and step through.
 *
 * Objective: the controls of anything played step by step (slides, a guided
 * tour, a story told frame by frame): the main button follows the state, the
 * arrows stop at either end, and the position is announced politely. Every
 * text comes from `labels` and `formatPosition`, with English defaults. The
 * icons are those of `@lucide/vue`, an optional peer dependency.
 */
const meta: Meta<typeof PlaybackControls> = {
  title: '02 - Molecules/PlaybackControls',
  component: PlaybackControls,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Previous, start/pause/resume/replay and next, with the position. The main button ' +
          'follows `state`; `closed` disables everything. Emits `command`. Needs `@lucide/vue`.',
      },
    },
  },
  argTypes: {
    state: { control: 'select', options: [...PLAYBACK_STATES] },
  },
  args: {
    ...generateMockData().props,
    onCommand: fn(),
  },
} satisfies Meta<typeof PlaybackControls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Stopped: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(args.onCommand).toHaveBeenCalledWith('start');
  },
};

export const Playing: Story = { args: { ...playbackPlayingMock } };

export const Paused: Story = { args: { ...playbackPausedMock } };

export const Finished: Story = {
  args: { ...playbackFinishedMock },
  play: async ({ canvasElement }) => {
    expect(within(canvasElement).getByRole('button', { name: 'Next' })).toBeDisabled();
  },
};

export const Closed: Story = {
  args: { ...playbackClosedMock },
  play: async ({ canvasElement }) => {
    for (const button of within(canvasElement).getAllByRole('button')) {
      expect(button).toBeDisabled();
    }
  },
};

export const CustomLabels: Story = {
  name: 'Custom labels (pt-BR)',
  args: { ...playbackPortugueseMock },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('group', { name: 'Reprodução' })).toBeDefined();
    expect(canvas.getByText('Slide 3 de 5')).toBeDefined();
    await userEvent.click(canvas.getByRole('button', { name: 'Próximo slide' }));
    await expect(args.onCommand).toHaveBeenCalledWith('next');
  },
};

/**
 * Custom properties — the position text takes its colour and size from the
 * `--storytype-playback-controls-…` properties of an ancestor.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  args: { ...playbackPausedMock },
  decorators: [
    () => ({
      template:
        '<div style="--storytype-playback-controls-position-color:#5b2a86;' +
        '--storytype-playback-controls-position-font-size:16px"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const position = getComputedStyle(within(canvasElement).getByText('3 of 5'));
    expect(position.color).toBe('rgb(91, 42, 134)');
    expect(position.fontSize).toBe('16px');
  },
};

/**
 * Styles — the nested rules of the `<style>` reach the elements.
 */
export const Styles: Story = {
  args: { ...playbackPausedMock },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Playback' });
    expect(getComputedStyle(group).columnGap).toBe('8px');
    const position = getComputedStyle(within(canvasElement).getByText('3 of 5'));
    expect(position.marginLeft).toBe('4px');
    expect(position.lineHeight).toBe('13px');
  },
};

/**
 * Responsive — the controls at a phone, a tablet and a desktop width, one
 * under the other (§9.6 of the standard).
 */
export const Responsive: Story = { ...responsiveOf(PlaybackControls) };
