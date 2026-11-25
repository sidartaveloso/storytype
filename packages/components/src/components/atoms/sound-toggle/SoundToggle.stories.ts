import type { Meta, StoryObj } from '@storybook/vue3';
import {
  createSoundLayer,
  createWebAudioEngine,
  EARSHOT_CREDIT,
  EARSHOT_SOUNDS,
  earshotPack,
  installUnlock,
  levelOfPreferences,
  memoryStorage,
  type PlayResult,
  preferencesForLevel,
  SOUND_LEVELS,
  type SoundLayer,
  type SoundLevel,
  type SoundMap,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { expect, userEvent, within } from 'storybook/test';
import { onBeforeUnmount, ref } from 'vue';
import Button from '../button/Button.vue';
import {
  generateMockData,
  soundToggleLabelledMock,
  soundToggleMutedMock,
} from './SoundToggle.mock';
import SoundToggle from './SoundToggle.vue';

type Movement = 'turn-page' | 'switch-on' | 'appear' | 'save';

/** The map of these stories: each movement, its sound and why. */
const DEMO_MAP: SoundMap<Movement> = {
  definitions: [
    {
      movement: 'turn-page',
      sounds: ['synth/page-turn'],
      intent: 'Paper under the fingers: light, never in the way.',
      nature: 'gesture',
      visualCue: 'The page turns.',
      gainDb: -2,
    },
    {
      movement: 'switch-on',
      sounds: ['synth/toggle-on'],
      intent: 'A switch that clicks into place.',
      nature: 'gesture',
      visualCue: 'The switch slides to on.',
      gainDb: -6,
    },
    {
      movement: 'appear',
      sounds: ['synth/pop', 'synth/tick'],
      intent: 'Something arrives: two variants, so it never sounds mechanical.',
      nature: 'gesture',
      visualCue: 'A card grows into place.',
      gainDb: -8,
    },
    {
      movement: 'save',
      sounds: ['synth/success'],
      intent: 'It is kept: a short, warm confirmation that stays even with reduced motion.',
      nature: 'milestone',
      visualCue: 'A check mark and "Saved".',
      gainDb: -6,
    },
  ],
  silences: [
    { moment: 'Typing', because: 'A sound per key would be noise.' },
    { moment: 'Errors', because: 'A failure is said on the screen, not punished with a sound.' },
  ],
};

/** A real sound layer: synthesised sounds, unlocked by the first gesture, nothing stored. */
function demoLayer(): { layer: SoundLayer<Movement>; stop: () => void } {
  const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const layer = createSoundLayer<Movement>({
    pack: SYNTHESIZED_SOUNDS,
    map: DEMO_MAP,
    engine: createWebAudioEngine(),
    storage: memoryStorage(),
    prefersReducedMotion: () => reducedMotion?.matches ?? false,
  });
  return { layer, stop: installUnlock([document], layer) };
}

const describe = (movement: Movement, result: PlayResult) =>
  result.kind === 'played'
    ? `Played “${movement}”.`
    : `“${movement}” stayed silent: ${result.reason}.`;

/**
 * SoundToggle — mutes and unmutes the sounds of an interface.
 *
 * Objective: one switch for the sound layer of `@storytype/sounds` (sounds as
 * source code: each movement has a sound chosen with intent, and one layer
 * decides when it plays, when it stays silent and why). The toggle follows the
 * layer, so every toggle agrees, and the layer remembers the choice.
 */
const meta: Meta<typeof SoundToggle> = {
  title: '01 - Atoms/SoundToggle',
  component: SoundToggle,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The mute switch of a sound layer (`@storytype/sounds`). It reads and follows the ' +
          'layer, and is named for what it does: "Mute sounds" or "Unmute sounds". Click ' +
          'anywhere first: browsers let sound out only after a gesture.',
      },
    },
  },
  args: { ...generateMockData().props },
} satisfies Meta<typeof SoundToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A sound board: the toggle with a real layer. Each button plays a movement of
 * the map; the line below says what played, or why it stayed silent.
 */
export const Default: Story = {
  render: () => ({
    components: { SoundToggle, Button },
    setup() {
      const { layer, stop } = demoLayer();
      onBeforeUnmount(stop);
      const said = ref('Click a movement. The first click also lets the sound out.');
      const play = (movement: Movement) => {
        said.value = describe(movement, layer.play(movement));
      };
      return { layer, said, play, definitions: DEMO_MAP.definitions, silences: DEMO_MAP.silences };
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 640px">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap">
          <SoundToggle :sounds="layer" variant="outline" />
          <Button v-for="d in definitions" :key="d.movement" size="sm" @click="play(d.movement)">
            {{ d.movement }}
          </Button>
        </div>
        <p aria-live="polite" style="margin: 0">{{ said }}</p>
        <table style="border-collapse: collapse; font-size: 13px">
          <thead>
            <tr>
              <th scope="col" style="text-align: left; padding: 6px">Movement</th>
              <th scope="col" style="text-align: left; padding: 6px">Nature</th>
              <th scope="col" style="text-align: left; padding: 6px">Intent</th>
              <th scope="col" style="text-align: left; padding: 6px">On screen</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in definitions" :key="d.movement" style="border-top: 1px solid #e3e6ef">
              <th scope="row" style="text-align: left; padding: 6px">{{ d.movement }}</th>
              <td style="padding: 6px">{{ d.nature }}</td>
              <td style="padding: 6px">{{ d.intent }}</td>
              <td style="padding: 6px">{{ d.visualCue }}</td>
            </tr>
          </tbody>
        </table>
        <p style="margin: 0; font-size: 13px">
          Silent on purpose:
          <span v-for="s in silences" :key="s.moment"> {{ s.moment }} — {{ s.because }} </span>
        </p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'save' }));
    await expect(canvas.getByText('Played “save”.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Mute sounds' }));
    await userEvent.click(canvas.getByRole('button', { name: 'save' }));
    await expect(canvas.getByText('“save” stayed silent: muted.')).toBeInTheDocument();
  },
};

export const Muted: Story = { args: { ...soundToggleMutedMock } };

export const WithLabel: Story = {
  name: 'With label (pt-BR)',
  args: { ...soundToggleLabelledMock },
};

/**
 * Levels: high, medium, low and off, as a segmented choice. The toggle and the
 * levels drive the same layer, so they always agree.
 */
export const Levels: Story = {
  render: () => ({
    components: { SoundToggle, Button },
    setup() {
      const { layer, stop } = demoLayer();
      const level = ref<SoundLevel>(levelOfPreferences(layer.preferences()));
      const unsubscribe = layer.subscribe(p => {
        level.value = levelOfPreferences(p);
      });
      onBeforeUnmount(() => {
        stop();
        unsubscribe();
      });
      const choose = (next: SoundLevel) => {
        const preferences = preferencesForLevel(next, layer.preferences());
        layer.mute(preferences.muted);
        layer.setVolume(preferences.volume);
        layer.play('switch-on');
      };
      return { layer, level, levels: SOUND_LEVELS, choose };
    },
    template: `
      <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
        <SoundToggle :sounds="layer" />
        <div role="group" aria-label="Sound level" style="display: flex; gap: 6px">
          <Button
            v-for="l in levels"
            :key="l"
            size="sm"
            :pressed="level === l"
            @click="choose(l)"
          >{{ l }}</Button>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'off' }));
    await expect(canvas.getByRole('button', { name: 'Unmute sounds' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Unmute sounds' }));
    await expect(canvas.getByRole('button', { name: 'medium' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  },
};

/** The earshot clips of `@storytype/sounds`, as URLs the Storybook serves. */
const earshotUrls = import.meta.glob<string>('../../../../../sounds/files/earshot/*.mp3', {
  query: '?url',
  import: 'default',
  eager: true,
});
const EARSHOT_PACK = earshotPack(
  file => earshotUrls[`../../../../../sounds/files/earshot/${file}`] ?? ''
);

/**
 * The sound catalogue of `@storytype/sounds`: every synthesised sound (no
 * file) and every earshot clip (MIT, files in the package). Click to listen;
 * a project's map then says which movement plays which.
 */
export const Catalogue: Story = {
  name: 'Sound catalogue',
  render: () => ({
    components: { SoundToggle, Button },
    setup() {
      const synthesised = Object.keys(SYNTHESIZED_SOUNDS);
      const earshot = EARSHOT_SOUNDS.map(sound => sound.id as string);
      const ids = [...synthesised, ...earshot];
      const layer = createSoundLayer<string>({
        pack: { ...SYNTHESIZED_SOUNDS, ...EARSHOT_PACK },
        map: {
          definitions: ids.map(id => ({
            movement: id,
            sounds: [id] as [string],
            intent: 'Listen to it.',
            nature: 'milestone' as const,
            visualCue: 'The button pressed.',
          })),
        },
        engine: createWebAudioEngine(),
        storage: memoryStorage(),
      });
      const stop = installUnlock([document], layer);
      onBeforeUnmount(stop);
      const said = ref('Click a sound to hear it.');
      const play = (id: string) => {
        const result = layer.play(id);
        said.value =
          result.kind === 'played' ? `Played ${id}.` : `${id} stayed silent: ${result.reason}.`;
      };
      return { layer, synthesised, earshot, said, play, credit: EARSHOT_CREDIT };
    },
    template: `
      <div style="display: grid; gap: 14px; max-width: 880px">
        <div style="display: flex; align-items: center; gap: 10px">
          <SoundToggle :sounds="layer" variant="outline" show-label />
          <p aria-live="polite" style="margin: 0">{{ said }}</p>
        </div>
        <section aria-labelledby="synthesised-title">
          <p id="synthesised-title" style="margin: 0 0 8px; font-weight: 650">
            Synthesised in code ({{ synthesised.length }}) — no files, no third-party licence
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 6px">
            <Button v-for="id in synthesised" :key="id" size="sm" @click="play(id)">{{ id }}</Button>
          </div>
        </section>
        <section aria-labelledby="earshot-title">
          <p id="earshot-title" style="margin: 0 0 4px; font-weight: 650">
            earshot clips ({{ earshot.length }})
          </p>
          <p style="margin: 0 0 8px; font-size: 13px">
            {{ credit.text }}:
            <a :href="credit.url" target="_blank" rel="noopener">repository</a> ·
            <a :href="credit.site" target="_blank" rel="noopener">site</a>.
            This credit covers these clips only, not the synthesised sounds.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 6px">
            <Button v-for="id in earshot" :key="id" size="sm" @click="play(id)">{{ id }}</Button>
          </div>
        </section>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'synth/page-turn' }));
    await expect(canvas.getByText('Played synth/page-turn.')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'swipe/paper' }));
    await expect(canvas.getByText('Played swipe/paper.')).toBeInTheDocument();
  },
};

/**
 * Interaction — the name follows the state: "Mute sounds" turns into "Unmute sounds".
 */
export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Mute sounds' }));
    await expect(canvas.getByRole('button', { name: 'Unmute sounds' })).toBeInTheDocument();
  },
};

/**
 * Styles — muted, the icon takes the muted colour of
 * `--storytype-sound-toggle-muted-color`.
 */
export const Styles: Story = {
  args: { ...soundToggleMutedMock },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Unmute sounds' });
    expect(getComputedStyle(button).color).toBe('rgb(75, 84, 104)');
  },
};
