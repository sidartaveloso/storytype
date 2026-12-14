import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  audioTranscriptPlayerFromPointMock,
  audioTranscriptPlayerPortugueseMock,
  generateMockData,
} from './AudioTranscriptPlayer.mock';
import AudioTranscriptPlayer from './AudioTranscriptPlayer.vue';

/**
 * AudioTranscriptPlayer — a recording read along with its transcript.
 *
 * Objective: an episode, an interview or a lesson that can be heard and read
 * at once. The current line follows the audio and stays in the middle of the
 * transcript (only the transcript scrolls, never the page); a line takes the
 * audio to where it starts. The stories use a silent recording.
 */
const meta: Meta<typeof AudioTranscriptPlayer> = {
  title: '02 - Molecules/AudioTranscriptPlayer',
  component: AudioTranscriptPlayer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Play/pause, back and forward `skip` seconds, the speed, the progress bar and the ' +
          'transcript. `v-model:current` is the line playing; `initialTime` opens at a point. ' +
          'Emits `time`, `seek`, `play`, `pause` and `ended`; exposes `play`, `pause` and `seek`.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    onSeek: fn(),
    'onUpdate:current': fn(),
  },
} satisfies Meta<typeof AudioTranscriptPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Play from 0:09/ }));
    await expect(args.onSeek).toHaveBeenCalledWith(9);
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: /Play from 0:09/ })).toHaveAttribute(
        'aria-current',
        'true'
      )
    );
  },
};

export const FromAPoint: Story = {
  args: audioTranscriptPlayerFromPointMock(),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(within(canvasElement).getByRole('button', { name: /Play from 0:09/ })).toHaveAttribute(
        'aria-current',
        'true'
      )
    );
  },
};

export const Portuguese: Story = {
  name: 'In Portuguese',
  args: audioTranscriptPlayerPortugueseMock(),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Tocar' })).toBeVisible();
  },
};

export const SpeedCycles: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Speed 1×' }));
    await expect(canvas.getByRole('button', { name: 'Speed 1.25×' })).toBeVisible();
  },
};
