<template>
  <main class="sounds">
    <header class="sounds__header">
      <p class="sounds__kicker">@storytype/sounds</p>
      <h1 class="sounds__title">Sounds</h1>
      <p class="sounds__lead">
        Sounds as source code: each movement of an interface gets a sound chosen with intent, and
        one layer decides when it plays, when it stays silent and why. These are the sounds that
        come with it: {{ synthesisedCount }} synthesised in code and {{ earshotCount }} earshot
        clips. Your project's map says which movement plays which; the names of your domain stay in
        your project.
      </p>
      <aside class="sounds__credit" aria-label="Credit">
        <p>
          Sounds created by <strong>{{ credit.author }}</strong> in
          <a :href="credit.url" target="_blank" rel="noopener">{{ credit.work }}</a>
          ({{ credit.license }}) ·
          <a :href="credit.site" target="_blank" rel="noopener">earshot's site</a>
        </p>
        <p class="sounds__credit-scope">
          This credit covers the earshot clips only, not the synthesised sounds. The licence ships
          with the files, in <code>files/earshot/LICENSE-EARSHOT.md</code>, and the credit is also
          data: <code>EARSHOT_CREDIT</code>, and <code>creditsFor(ids)</code> for the sounds an app
          uses.
        </p>
      </aside>
    </header>

    <SoundMap
      :sounds="layer"
      :entries="entries"
      :groups="groups"
      :credits="credits"
      layout="grid"
      :interval="1200"
    />
  </main>
</template>

<script setup lang="ts">
import {
  createSoundLayer,
  createWebAudioEngine,
  creditsFor,
  EARSHOT_CREDIT,
  EARSHOT_SOUNDS,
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
import { STORYBOOK_EARSHOT_PACK } from './earshot-pack';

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

/** The earshot families, by the start of the id. */
const EARSHOT_FAMILIES = [
  {
    title: 'earshot · Ticks, clicks and taps',
    prefixes: ['hover_tick/', 'pro_hover_tick/', 'pro_click/', 'pro_tap/'],
  },
  { title: 'earshot · Switches', prefixes: ['toggle/'] },
  {
    title: 'earshot · Swipes, zips and pops',
    prefixes: ['swipe/', 'pro_zip/', 'ui_pop/', 'pro_pop/', 'pro_pop_in/'],
  },
  {
    title: 'earshot · Notes and signals',
    prefixes: ['mallet/', 'notify/', 'pro_notify/', 'pro_logo_sting/'],
  },
] as const;

const EARSHOT_NOTE = 'Sounds created by Leon Lin in earshot (MIT).';

const earshotIds = EARSHOT_SOUNDS.map(sound => sound.id as string);
const synthesisedIds = Object.keys(SYNTHESIZED_SOUNDS);
const synthesisedCount = synthesisedIds.length;
const earshotCount = earshotIds.length;
const credit = EARSHOT_CREDIT;

const entries: SoundMapEntry[] = [
  ...synthesisedIds.map(id => ({
    movement: id,
    label: id.replace('synth/', ''),
    sounds: [id],
    intent: SYNTHESISED[id],
  })),
  // The id is the name: no need to show it twice.
  ...earshotIds.map(id => ({ movement: id })),
];

const groups: SoundMapGroup[] = [
  {
    title: 'Synthesised · Interface',
    description:
      'Made with the Web Audio API at the moment they play: no files to load, no third-party licence.',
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
    title: 'Synthesised · Body, cloth and air',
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
    title: 'Synthesised · Small electronics',
    movements: [
      'synth/ping-bright',
      'synth/data-chirps',
      'synth/switch-amplify',
      'synth/charge-spark',
      'synth/hum-falling',
      'synth/boot-arpeggio',
    ],
  },
  ...EARSHOT_FAMILIES.map(family => ({
    title: family.title,
    description: EARSHOT_NOTE,
    movements: earshotIds.filter(id => family.prefixes.some(prefix => id.startsWith(prefix))),
  })),
];

const credits = creditsFor([...synthesisedIds, ...earshotIds]);

// Every sound as a milestone of its own: here, listening is the point.
const layer = createSoundLayer<string>({
  pack: { ...SYNTHESIZED_SOUNDS, ...STORYBOOK_EARSHOT_PACK },
  map: {
    definitions: [...synthesisedIds, ...earshotIds].map(id => ({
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

  &__credit {
    display: grid;
    gap: 6px;
    max-width: 46em;
    padding: 14px 16px;
    border-left: 4px solid $brand;
    border-radius: 10px;
    background: #f5f6fd;

    p {
      margin: 0;
      font: 400 14px/1.55 $font;
      color: #1f2433;
    }

    a {
      color: $brand;
      font-weight: 600;
    }
  }

  &__credit-scope {
    font-size: 13px !important;
    color: $muted !important;
  }
}
</style>
