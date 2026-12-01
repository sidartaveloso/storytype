<template>
  <main class="sounds">
    <header class="sounds__header">
      <p class="sounds__kicker">@storytype/sounds</p>
      <h1 class="sounds__title">Sounds</h1>
      <p class="sounds__lead">
        Sounds as source code: each movement of an interface gets a sound chosen with intent, and
        one layer decides when it plays, when it stays silent and why. These are the
        {{ synthesisedCount }}
        sounds <code>@storytype/sounds</code> makes in code, with the Web Audio API, at the moment
        they play: no files to load, no third-party licence. Your project's map says which movement
        plays which; the names of your domain stay in your project. The earshot catalogue, every
        sound of it, is on the next page.
      </p>
    </header>

    <SoundMap :sounds="layer" :entries="entries" :groups="groups" layout="grid" :interval="1200" />
  </main>
</template>

<script setup lang="ts">
import {
  createSoundLayer,
  createWebAudioEngine,
  installUnlock,
  memoryStorage,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { onBeforeUnmount } from 'vue';
import type {
  SoundMapEntry,
  SoundMapGroup,
} from '../../src/components/organisms/sound-map/SoundMap.types';
import SoundMap from '../../src/components/organisms/sound-map/SoundMap.vue';

/** What each synthesised sound is, and what it suits. */
const SYNTHESISED: Readonly<Record<string, string>> = {
  'synth/tick': 'A short, bright click, for small steps and hovers.',
  'synth/pop': 'A round bubble that drops in pitch, for things that appear.',
  'synth/toggle-on': 'A switch turning on: two clicks going up.',
  'synth/toggle-off': 'A switch turning off: two clicks going down.',
  'synth/page-turn': 'A breath of paper that sweeps up and fades.',
  'synth/chime': 'Two bell-like partials, for a milestone.',
  'synth/success': 'Three notes going up, for something finished.',
  'synth/cloth-grab': 'Cloth grabbed: two short tugs.',
  'synth/cloth-drag': 'Cloth dragged, rising.',
  'synth/whoosh-turn': 'A short whoosh that travels from one side to the other.',
  'synth/whoosh-fall': 'A long whoosh, then a slap and a body landing.',
  'synth/swish-tap': 'A quick swish and a light tap.',
  'synth/slide-down': 'Air going down, softly.',
  'synth/thump-short': 'A low, short thump: something fits into place.',
  'synth/settle-soft': 'Settling down, soft and low.',
  'synth/slap': 'A strong slap and a soft landing.',
  'synth/fall-slap': 'A fall: a slap and a body landing.',
  'synth/fall-side': 'The same fall, lighter.',
  'synth/double-knock': 'Two firm knocks.',
  'synth/ping-bright': 'A bright ping.',
  'synth/data-chirps': 'Quick digital chirps: data on the move.',
  'synth/switch-amplify': 'A switch clicks, and a small tone grows.',
  'synth/charge-spark': 'A tone charging up, then a spark.',
  'synth/hum-falling': 'A hum whose filter closes: something slowing down.',
  'synth/boot-arpeggio': 'A low hum, then a start-up arpeggio.',
};

const synthesisedIds = Object.keys(SYNTHESIZED_SOUNDS);
const synthesisedCount = synthesisedIds.length;

const entries: SoundMapEntry[] = synthesisedIds.map(id => ({
  movement: id,
  label: id.replace('synth/', ''),
  sounds: [id],
  intent: SYNTHESISED[id],
}));

const groups: SoundMapGroup[] = [
  {
    title: 'Interface',
    movements: [
      'synth/tick',
      'synth/pop',
      'synth/toggle-on',
      'synth/toggle-off',
      'synth/page-turn',
      'synth/chime',
      'synth/success',
    ],
  },
  {
    title: 'Body, cloth and air',
    movements: [
      'synth/cloth-grab',
      'synth/cloth-drag',
      'synth/whoosh-turn',
      'synth/whoosh-fall',
      'synth/swish-tap',
      'synth/slide-down',
      'synth/thump-short',
      'synth/settle-soft',
      'synth/slap',
      'synth/fall-slap',
      'synth/fall-side',
      'synth/double-knock',
    ],
  },
  {
    title: 'Small electronics',
    movements: [
      'synth/ping-bright',
      'synth/data-chirps',
      'synth/switch-amplify',
      'synth/charge-spark',
      'synth/hum-falling',
      'synth/boot-arpeggio',
    ],
  },
];

// Every sound as a milestone of its own: here, listening is the point.
const layer = createSoundLayer<string>({
  pack: SYNTHESIZED_SOUNDS,
  map: {
    definitions: synthesisedIds.map(id => ({
      movement: id,
      sounds: [id] as [string],
      intent: 'Listen to it.',
      nature: 'milestone' as const,
      visualCue: 'The row that plays is highlighted.',
    })),
  },
  engine: createWebAudioEngine(),
  storage: memoryStorage(),
});
onBeforeUnmount(installUnlock([document], layer));
</script>

<style scoped lang="scss">
$ink: #111827;
$muted: #4b5468;
$brand: #2c3f91;
$font: system-ui, -apple-system, 'Segoe UI', sans-serif;

.sounds {
  display: grid;
  gap: 28px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  color: $ink;
  font-family: $font;

  code {
    font: 500 0.9em ui-monospace, SFMono-Regular, Menlo, monospace;
  }

  &__header {
    display: grid;
    gap: 12px;
  }

  &__kicker {
    margin: 0;
    font: 700 12px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.06em;
    color: $brand;
  }

  &__title {
    margin: 0;
    font: 750 40px/1.05 $font;
    letter-spacing: -0.03em;
  }

  &__lead {
    margin: 0;
    max-width: 46em;
    font: 400 16px/1.6 $font;
    color: $muted;
  }
}
</style>
