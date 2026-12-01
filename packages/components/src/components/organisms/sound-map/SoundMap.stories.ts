import type { Meta, StoryObj } from '@storybook/vue3';
import {
  createSoundLayer,
  createWebAudioEngine,
  creditsFor,
  installUnlock,
  memoryStorage,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { EARSHOT_SOUNDS } from '@storytype/sounds-earshot';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { onBeforeUnmount, ref } from 'vue';
import { responsive } from '../../../../.storybook/responsive';
import { STORYBOOK_EARSHOT_PACK } from '../../../../.storybook/sounds/earshot-pack';
import {
  generateMockData,
  soundMapEntriesMock,
  soundMapFullMock,
  soundMapGroupsMock,
  soundMapPortugueseMock,
  soundMapSequencesMock,
  soundMapSilencesMock,
} from './SoundMap.mock';
import type { SoundMapEntry, SoundMapProps } from './SoundMap.types';
import SoundMap from './SoundMap.vue';

/** The rows of these stories: the mock's, one of them an earshot clip, to show its credit. */
const ENTRIES: readonly SoundMapEntry[] = soundMapEntriesMock.map(entry =>
  entry.movement === 'swipe-away'
    ? { ...entry, sounds: ['swipe/paper'], intent: 'Paper sliding: the card leaves to the side.' }
    : entry
);

/** Groups, a sequence of steps, the silences and the credits of the sounds the map plays. */
const FULL: Partial<SoundMapProps> = {
  groups: soundMapGroupsMock,
  sequences: soundMapSequencesMock,
  silences: soundMapSilencesMock,
  credits: creditsFor(
    ENTRIES.flatMap(entry => entry.sounds ?? []),
    EARSHOT_SOUNDS
  ),
};

/**
 * A render with a real sound layer: synthesised sounds and an earshot clip,
 * unlocked by the first gesture, nothing stored, and the reduced motion switch
 * wired to the layer.
 */
const live =
  (extra: Partial<SoundMapProps> = {}) =>
  () => ({
    components: { SoundMap },
    setup() {
      const reducedMotion = ref(
        globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
      );
      const layer = createSoundLayer({
        pack: { ...SYNTHESIZED_SOUNDS, ...STORYBOOK_EARSHOT_PACK },
        map: {
          definitions: ENTRIES.map(entry => ({
            movement: entry.movement,
            sounds: (entry.sounds ?? []) as [string, ...string[]],
            intent: entry.intent ?? '',
            nature: entry.nature ?? 'gesture',
            visualCue: entry.visualCue ?? '',
          })),
        },
        engine: createWebAudioEngine(),
        storage: memoryStorage(),
        prefersReducedMotion: () => reducedMotion.value,
      });
      onBeforeUnmount(installUnlock([document], layer));
      return { layer, reducedMotion, extra, entries: ENTRIES };
    },
    template: `
      <SoundMap
        v-bind="extra"
        :sounds="layer"
        :entries="entries"
        v-model:reduced-motion="reducedMotion"
      />`,
  });

/**
 * SoundMap — the map of an interface's sounds, to hear and to review.
 *
 * Objective: the sound design of an interface on one page, for the people who
 * make it and the people who review it. Each movement with its sound, why it
 * sounds like that and what the screen shows at the same time; the steps of a
 * movement that has several; the moments that stay silent on purpose; and the
 * credits of the sounds that came from someone else's work. One button plays a
 * sound; "Play all in sequence" plays every one, the row that sounds
 * highlighted and kept in view.
 */
const meta: Meta<typeof SoundMap> = {
  title: '03 - Organisms/SoundMap',
  component: SoundMap,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The map of a sound layer (`@storytype/sounds`): give it the layer and the definitions ' +
          'of its map, and optionally groups, sequences of steps, silences and credits ' +
          '(`creditsFor`). Click anywhere first: browsers let sound out only after a gesture.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof SoundMap>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The rows in one list, with real sounds. */
export const Default: Story = {
  render: live(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Play: Saved' }));
    await expect(canvas.getByText('Played: Saved')).toBeInTheDocument();
  },
};

/**
 * Everything: the rows in groups, each with its button; a movement made of
 * steps, one of them silent on purpose; the silences; and the credit of the
 * earshot clip the map plays, and of nothing else.
 */
export const Complete: Story = {
  render: live(FULL),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const credits = canvas.getByRole('heading', { name: 'Credits' }).closest('section');
    await expect(credits).toHaveTextContent('Sounds created by Leon Lin in earshot (MIT)');
    await expect(canvas.getByRole('heading', { name: 'Step by step' })).toBeInTheDocument();
  },
};

/**
 * Play all in sequence — one sound every interval, from top to bottom; the row
 * that sounds is highlighted (`aria-current`) and kept in view, and the
 * caption says which one it is. The same button stops it.
 */
export const PlayAllInSequence: Story = {
  name: 'Play all in sequence',
  render: live({ ...FULL, interval: 400 }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Play all in sequence' }));
    await expect(canvas.getByText('Playing 1 of 5: Open a note')).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByText('Playing 2 of 5: Check an item')).toBeVisible());
    const current = canvasElement.querySelector('[aria-current="true"]');
    await expect(current).toHaveTextContent('Check an item');
    await userEvent.click(canvas.getByRole('button', { name: 'Stop the sequence' }));
    await expect(canvas.getByRole('button', { name: 'Play all in sequence' })).toBeInTheDocument();
  },
};

/** The steps of a sequence, one after the other: the silent step is said, not skipped. */
export const Steps: Story = {
  render: live({ ...FULL, stepInterval: 300 }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'Play the 4 steps: A checklist, from first to last' })
    );
    await waitFor(() =>
      expect(
        canvas.getByText('Playing 3 of 4: Read the next one. · Silent on purpose')
      ).toBeVisible()
    );
    await expect(canvasElement.querySelector('[aria-current="step"]')).toHaveTextContent(
      'Read the next one.'
    );
  },
};

/**
 * Reduced motion — with it, the gestures stay quiet and the milestones stay.
 * The switch shows when `v-model:reduced-motion` is bound to the layer.
 */
export const ReducedMotion: Story = {
  render: live(FULL),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Reduced motion' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Play: Open a note' }));
    await expect(
      canvas.getByText('Open a note stayed silent: gestures stay quiet with reduced motion')
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Play: Saved' }));
    await expect(canvas.getByText('Played: Saved')).toBeInTheDocument();
  },
};

/** Every text can be changed: here, in Brazilian Portuguese. */
export const Portuguese: Story = {
  name: 'In Portuguese (pt-BR)',
  render: live({ ...FULL, labels: soundMapPortugueseMock.labels }),
};

/** With an invented brand, dressed only through its custom properties. */
export const Branded: Story = {
  render: () => ({
    components: { Story: live(FULL)() },
    template: `
      <div
        style="
          padding: 20px;
          border-radius: 16px;
          background: #101a33;
          --storytype-sound-map-ink: #f3f6ff;
          --storytype-sound-map-muted: #b7c3e3;
          --storytype-sound-map-line: #2b3d6b;
          --storytype-sound-map-surface: #16223f;
          --storytype-sound-map-accent: #fbbf24;
          --storytype-sound-map-on-accent: #101a33;
          --storytype-sound-map-playing-bg: #1f2e55;
          --storytype-sound-map-gesture: #a9b8de;
          --storytype-sound-map-milestone: #ffa477;
          --storytype-button-bg: #16223f;
          --storytype-button-color: #f3f6ff;
          --storytype-button-border-color: #3a4f85;
          --storytype-button-hover-bg: #1f2e55;
          --storytype-button-primary-bg: #fbbf24;
          --storytype-button-primary-color: #101a33;
        "
      >
        <Story />
      </div>`,
  }),
};

/** The map at a phone, a tablet and a desktop width (§9.6 of the standard). */
export const Responsive: Story = { ...responsive(live(FULL)) };

/**
 * Styles — the nested rules of the `<style>` reach the elements, and the
 * colours come from the custom properties.
 */
export const Styles: Story = {
  args: { ...soundMapFullMock },
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('.storytype-sound-map__row');
    expect(getComputedStyle(row as Element).borderRadius).toBe('14px');
    const milestone = canvasElement.querySelector('.storytype-sound-map__chip--milestone');
    expect(getComputedStyle(milestone as Element).color).toBe('rgb(154, 52, 18)');
    const bar = canvasElement.querySelector('.storytype-sound-map__bar');
    expect(getComputedStyle(bar as Element).position).toBe('sticky');
  },
};
