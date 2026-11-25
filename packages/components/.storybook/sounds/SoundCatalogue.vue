<template>
  <main class="sounds">
    <header class="sounds__header">
      <p class="sounds__kicker">@storytype/sounds</p>
      <h1 class="sounds__title">Sounds</h1>
      <p class="sounds__lead">
        Sounds as source code: each movement of an interface gets a sound chosen with intent, and
        one layer decides when it plays, when it stays silent and why. These are the sounds that
        come with it. Your project's map says which movement plays which; the names of your domain
        stay in your project.
      </p>
      <div class="sounds__bar">
        <SoundToggle :sounds="layer" variant="outline" show-label />
        <p class="sounds__said" aria-live="polite">{{ said }}</p>
      </div>
    </header>

    <section class="sounds__group" aria-labelledby="synthesised-title">
      <h2 id="synthesised-title" class="sounds__h2">
        Synthesised in code <span>{{ synthesisedCount }}</span>
      </h2>
      <p class="sounds__note">
        Made by <code>@storytype/sounds</code> with the Web Audio API, at the moment they play: no
        files to load, no third-party licence.
      </p>
      <div v-for="family in FAMILIES" :key="family.title" class="sounds__family">
        <h3 class="sounds__h3">{{ family.title }}</h3>
        <div class="sounds__buttons">
          <Button v-for="id in family.ids" :key="id" size="sm" :icon="Play" @click="play(id)">
            {{ id.replace('synth/', '') }}
          </Button>
        </div>
      </div>
    </section>

    <section class="sounds__group" aria-labelledby="earshot-title">
      <h2 id="earshot-title" class="sounds__h2">earshot clips <span>{{ earshot.length }}</span></h2>
      <aside class="sounds__credit" aria-label="Credit">
        <p>
          Sounds created by <strong>{{ credit.author }}</strong> in
          <a :href="credit.url" target="_blank" rel="noopener">{{ credit.work }}</a>
          ({{ credit.license }}) ·
          <a :href="credit.site" target="_blank" rel="noopener">earshot's site</a>
        </p>
        <p class="sounds__credit-scope">
          This credit covers these clips only, not the synthesised sounds. The licence ships with
          the files, in <code>files/earshot/LICENSE-EARSHOT.md</code>, and the credit is also data:
          <code>EARSHOT_CREDIT</code>, and <code>creditsFor(ids)</code> for the sounds an app uses.
        </p>
      </aside>
      <div class="sounds__buttons">
        <Button v-for="id in earshot" :key="id" size="sm" :icon="Play" @click="play(id)">
          {{ id }}
        </Button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { Play } from '@lucide/vue';
import {
  createSoundLayer,
  createWebAudioEngine,
  EARSHOT_CREDIT,
  EARSHOT_SOUNDS,
  earshotPack,
  installUnlock,
  memoryStorage,
  SYNTHESIZED_SOUNDS,
} from '@storytype/sounds';
import { onBeforeUnmount, ref } from 'vue';
import Button from '../../src/components/atoms/button/Button.vue';
import SoundToggle from '../../src/components/atoms/sound-toggle/SoundToggle.vue';

/** The earshot clips of `@storytype/sounds`, as URLs this Storybook serves. */
const earshotUrls = import.meta.glob<string>('../../../sounds/files/earshot/*.mp3', {
  query: '?url',
  import: 'default',
  eager: true,
});
const EARSHOT_PACK = earshotPack(
  file => earshotUrls[`../../../sounds/files/earshot/${file}`] ?? ''
);

/** The synthesised sounds, by what they suit. */
const FAMILIES = [
  {
    title: 'Interface',
    ids: [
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
    ids: [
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
    ids: [
      'synth/ping-bright',
      'synth/data-chirps',
      'synth/switch-amplify',
      'synth/charge-spark',
      'synth/hum-falling',
      'synth/boot-arpeggio',
    ],
  },
] as const;

const synthesisedCount = Object.keys(SYNTHESIZED_SOUNDS).length;
const earshot = EARSHOT_SOUNDS.map(sound => sound.id as string);
const credit = EARSHOT_CREDIT;

// Every sound as a milestone of its own: here, listening is the point.
const ids = [...Object.keys(SYNTHESIZED_SOUNDS), ...earshot];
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

const said = ref('Click a sound to hear it. The first click also lets the sound out.');
function play(id: string): void {
  const result = layer.play(id);
  said.value =
    result.kind === 'played' ? `Played ${id}.` : `${id} stayed silent: ${result.reason}.`;
}
</script>

<style scoped lang="scss">
$ink: #111827;
$muted: #4b5468;
$brand: #2c3f91;
$line: #e3e6ef;
$font: system-ui, -apple-system, 'Segoe UI', sans-serif;

.sounds {
  display: grid;
  gap: 32px;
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

  &__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-top: 6px;
  }

  &__said {
    margin: 0;
    font: 500 14px/1.4 $font;
    color: #39415a;
  }

  &__group {
    display: grid;
    gap: 14px;
    padding: 24px;
    border: 1px solid $line;
    border-radius: 18px;
    background: #ffffff;
  }

  &__h2 {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin: 0;
    font: 750 24px/1.2 $font;
    letter-spacing: -0.02em;

    span {
      padding: 2px 9px;
      border-radius: 999px;
      font: 650 13px/1.4 $font;
      color: $brand;
      background: #eef0fb;
    }
  }

  &__h3 {
    margin: 4px 0 8px;
    font: 650 14px/1.3 $font;
    color: #39415a;
  }

  &__note {
    margin: 0;
    font: 400 14px/1.55 $font;
    color: $muted;
  }

  &__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__credit {
    display: grid;
    gap: 6px;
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
