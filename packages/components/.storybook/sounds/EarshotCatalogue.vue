<template>
  <main class="earshot">
    <header class="earshot__header">
      <p class="earshot__kicker">@storytype/sounds-earshot</p>
      <h1 class="earshot__title">earshot</h1>
      <p class="earshot__lead">
        Every sound of earshot: {{ sounds.length }} sounds in {{ groups.length }} groups, the ones
        its site publishes for earshot 1.0.0 and {{ keptCount }} members of its bank the site leaves
        out, kept from earshot 0.4.0. All at one level ({{ loudness }}
        LUFS), so a map can mix them. Pick a group, play a sound, or play them all in sequence.
      </p>
      <aside class="earshot__credit" aria-label="Credit">
        <p>
          Sounds created by <strong>{{ credit.author }}</strong> in
          <a :href="credit.url" target="_blank" rel="noopener">{{ credit.work }}</a>
          ({{ credit.license }}) ·
          <a :href="credit.site" target="_blank" rel="noopener">earshot's site</a>
        </p>
        <p class="earshot__credit-scope">
          {{ learnedCount }}
          of them are made from recordings in the public domain (CC0 1.0): they also credit who
          recorded them, below each group and in
          <code>files/CREDITS-RECORDINGS.md</code>. As data:
          <code>creditsFor(ids, EARSHOT_SOUNDS)</code>.
        </p>
      </aside>
      <!-- biome-ignore lint/a11y/useSemanticElements: a group of toggle buttons, not a fieldset of form fields. -->
      <div class="earshot__groups" role="group" aria-label="Group">
        <Button
          v-for="name in groups"
          :key="name"
          size="sm"
          :pressed="name === group"
          @click="group = name"
        >
          {{ name }} <span class="earshot__count">{{ countOf(name) }}</span>
        </Button>
      </div>
    </header>

    <SoundMap
      :key="group"
      :sounds="layer"
      :entries="entries"
      :groups="families"
      :credits="credits"
      layout="grid"
      :interval="1500"
    />
  </main>
</template>

<script setup lang="ts">
import {
  createSoundLayer,
  createWebAudioEngine,
  creditsFor,
  installUnlock,
  memoryStorage,
  type SoundLayer,
} from '@storytype/sounds';
import {
  EARSHOT_CREDIT,
  EARSHOT_GROUPS,
  EARSHOT_LOUDNESS_LUFS,
  EARSHOT_SOUNDS,
} from '@storytype/sounds-earshot';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import Button from '../../src/components/atoms/button/Button.vue';
import type {
  SoundMapEntry,
  SoundMapGroup,
} from '../../src/components/organisms/sound-map/SoundMap.types';
import SoundMap from '../../src/components/organisms/sound-map/SoundMap.vue';

const sounds = EARSHOT_SOUNDS;
const groups = EARSHOT_GROUPS;
const loudness = EARSHOT_LOUDNESS_LUFS;
const credit = EARSHOT_CREDIT;
const learnedCount = sounds.filter(sound => sound.learned).length;
const keptCount = sounds.filter(sound => sound.version !== '1.0.0').length;
const countOf = (name: string): number => sounds.filter(sound => sound.group === name).length;

const group = ref(groups[0] ?? '');
const shown = computed(() => sounds.filter(sound => sound.group === group.value));

/** What a row says besides the sound's own words. */
const note = (loop: boolean, learned: boolean, version: string): string | undefined =>
  [
    loop ? 'A loop, about 6 s' : '',
    learned ? 'Made from recordings in the public domain' : '',
    version !== '1.0.0' ? `From earshot ${version}` : '',
  ]
    .filter(Boolean)
    .join(' · ') || undefined;

const entries = computed((): SoundMapEntry[] =>
  shown.value.map(sound => ({
    movement: sound.id,
    where: note(sound.loop, sound.learned, sound.version),
    intent: sound.says,
  }))
);
const families = computed((): SoundMapGroup[] => {
  const byFamily = new Map<string, string[]>();
  for (const sound of shown.value) {
    byFamily.set(sound.family, [...(byFamily.get(sound.family) ?? []), sound.id]);
  }
  return [...byFamily].map(([family, movements]) => ({ title: family, movements }));
});
const credits = computed(() =>
  creditsFor(
    shown.value.map(sound => sound.id),
    EARSHOT_SOUNDS
  )
);

/*
 * One layer per group, every sound a milestone (listening is the point). The
 * files are fetched when played, not on the first click: a group can have
 * two hundred of them.
 */
const engine = createWebAudioEngine();
const lazyEngine = { play: engine.play, unlock: () => engine.unlock([]) };
const layerFor = (name: string): SoundLayer<string> => {
  const inGroup = sounds.filter(sound => sound.group === name);
  return createSoundLayer<string>({
    pack: Object.fromEntries(inGroup.map(sound => [sound.id, `./earshot/${sound.file}`])),
    map: {
      definitions: inGroup.map(sound => ({
        movement: sound.id,
        sounds: [sound.id] as [string],
        intent: sound.says,
        nature: 'milestone' as const,
        visualCue: 'The row that plays is highlighted.',
      })),
    },
    engine: lazyEngine,
    storage: memoryStorage(),
  });
};
const layer = shallowRef(layerFor(group.value));
let stop = installUnlock([document], layer.value);
watch(group, name => {
  stop();
  layer.value = layerFor(name);
  stop = installUnlock([document], layer.value);
});
onBeforeUnmount(() => stop());
</script>

<style scoped lang="scss">
$ink: #111827;
$muted: #4b5468;
$brand: #2c3f91;
$font: system-ui, -apple-system, 'Segoe UI', sans-serif;

.earshot {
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

  &__groups {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
  }

  &__count {
    font-variant-numeric: tabular-nums;
    font-weight: 400;
  }
}
</style>
