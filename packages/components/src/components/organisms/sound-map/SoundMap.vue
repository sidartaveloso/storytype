<template>
  <div ref="root" class="storytype-sound-map">
    <div class="storytype-sound-map__bar">
      <div class="storytype-sound-map__controls">
        <SoundToggle
          :sounds="sounds"
          variant="outline"
          show-label
          :labels="{ mute: text.mute, unmute: text.unmute }"
        />
        <label class="storytype-sound-map__volume">
          <span>{{ text.volume }}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="volume"
            :aria-valuetext="`${percent}%`"
            @input="setVolume"
          />
          <span class="storytype-sound-map__percent" aria-hidden="true">{{ percent }}%</span>
        </label>
        <!-- biome-ignore lint/a11y/noLabelWithoutControl: the label's text is an interpolation, which the rule does not read. -->
        <label v-if="reducedMotion !== undefined" class="storytype-sound-map__check">
          <span>{{ text.reducedMotion }}</span>
          <input type="checkbox" :checked="reducedMotion" @change="setReducedMotion" />
        </label>
        <Button
          variant="primary"
          :icon="isRunning(ALL) ? Square : Play"
          @click="isRunning(ALL) ? stop() : start(ALL, allItems, interval)"
        >
          {{ isRunning(ALL) ? text.stop : text.playAll }}
        </Button>
      </div>
      <p class="storytype-sound-map__status" aria-live="polite">{{ status }}</p>
    </div>

    <component
      :is="section.title ? 'section' : 'div'"
      v-for="section in sections"
      :key="section.key"
      class="storytype-sound-map__group"
    >
      <header v-if="section.title" class="storytype-sound-map__group-header">
        <component :is="heading" class="storytype-sound-map__title">
          {{ section.title }}
        </component>
        <Button
          size="sm"
          :icon="isRunning(section.key) ? Square : Play"
          :aria-label="isRunning(section.key) ? text.stop : `${text.playGroup}: ${section.title}`"
          @click="
            isRunning(section.key) ? stop() : start(section.key, itemsOf(section), interval)
          "
        >
          {{ isRunning(section.key) ? text.stop : text.playGroup }}
        </Button>
      </header>
      <p v-if="section.description" class="storytype-sound-map__description">
        {{ section.description }}
      </p>
      <ul class="storytype-sound-map__rows" :class="`storytype-sound-map__rows--${layout}`">
        <li
          v-for="entry in section.entries"
          :key="entry.movement"
          class="storytype-sound-map__row"
          :class="{ 'storytype-sound-map__row--playing': current === keyOf(section, entry) }"
          :data-key="keyOf(section, entry)"
          :aria-current="current === keyOf(section, entry) ? 'true' : undefined"
        >
          <Button
            size="sm"
            :icon="Play"
            :aria-label="`${text.play}: ${labelOf(entry)}`"
            @click="playOne(keyOf(section, entry), entry)"
          />
          <div class="storytype-sound-map__text">
            <div class="storytype-sound-map__top">
              <strong class="storytype-sound-map__label">{{ labelOf(entry) }}</strong>
              <span
                v-if="entry.nature"
                class="storytype-sound-map__chip"
                :class="`storytype-sound-map__chip--${entry.nature}`"
              >
                {{ text[entry.nature] }}
              </span>
              <code v-for="id in entry.sounds" :key="id" class="storytype-sound-map__id"
                >{{ id }}</code
              >
            </div>
            <p v-if="entry.where" class="storytype-sound-map__where">{{ entry.where }}</p>
            <p v-if="entry.intent" class="storytype-sound-map__intent">{{ entry.intent }}</p>
            <p v-if="entry.visualCue" class="storytype-sound-map__cue">
              <span>{{ text.onScreen }}</span> {{ entry.visualCue }}
            </p>
          </div>
        </li>
      </ul>
    </component>

    <section v-if="sequences.length > 0" class="storytype-sound-map__group">
      <component :is="heading" class="storytype-sound-map__title">
        {{ text.sequences }}
      </component>
      <div class="storytype-sound-map__sequences">
        <article
          v-for="(sequence, s) in sequences"
          :key="sequence.title"
          class="storytype-sound-map__sequence"
          :aria-labelledby="`${uid}-sequence-${s}`"
        >
          <header class="storytype-sound-map__group-header">
            <component
              :is="subheading"
              :id="`${uid}-sequence-${s}`"
              class="storytype-sound-map__subtitle"
            >
              {{ sequence.title }}
            </component>
            <Button
              size="sm"
              :icon="isRunning(sequenceId(s)) ? Square : Play"
              :aria-label="
                isRunning(sequenceId(s))
                  ? text.stop
                  : `${fill(text.playSteps, { count: sequence.steps.length })}: ${sequence.title}`
              "
              @click="
                isRunning(sequenceId(s))
                  ? stop()
                  : start(sequenceId(s), stepsOf(sequence, s), stepInterval)
              "
            >
              {{ isRunning(sequenceId(s))
                  ? text.stop
                  : fill(text.playSteps, { count: sequence.steps.length }) }}
            </Button>
          </header>
          <p v-if="sequence.description" class="storytype-sound-map__description">
            {{ sequence.description }}
          </p>
          <ol class="storytype-sound-map__steps">
            <li
              v-for="(step, i) in sequence.steps"
              :key="i"
              class="storytype-sound-map__step"
              :class="{ 'storytype-sound-map__step--playing': current === `${sequenceId(s)}:${i}` }"
              :data-key="`${sequenceId(s)}:${i}`"
              :aria-current="current === `${sequenceId(s)}:${i}` ? 'step' : undefined"
            >
              <span class="storytype-sound-map__number" aria-hidden="true">{{ i + 1 }}</span>
              <span class="storytype-sound-map__caption">{{ step.caption }}</span>
              <span
                class="storytype-sound-map__step-sound"
                :class="{ 'storytype-sound-map__step-sound--silent': !step.movement }"
              >
                {{ step.movement ? labelOfMovement(step.movement) : text.silentStep }}
              </span>
            </li>
          </ol>
        </article>
      </div>
    </section>

    <section v-if="silences.length > 0" class="storytype-sound-map__group">
      <component :is="heading" class="storytype-sound-map__title">
        {{ text.silences }}
      </component>
      <dl class="storytype-sound-map__silences">
        <div v-for="silence in silences" :key="silence.moment">
          <dt>{{ silence.moment }}</dt>
          <dd>{{ silence.because }}</dd>
        </div>
      </dl>
    </section>

    <section
      v-if="credits.length > 0"
      class="storytype-sound-map__group storytype-sound-map__credits"
    >
      <component :is="heading" class="storytype-sound-map__title">
        {{ text.credits }}
      </component>
      <ul>
        <li v-for="credit in credits" :key="credit.url">
          {{ text.soundsBy }} <strong>{{ credit.author }}</strong> {{ text.soundsIn }}
          <a :href="credit.url" target="_blank" rel="noopener">{{ credit.work }}</a>
          ({{ credit.license }})<template v-if="credit.site">
            ·
            <a :href="credit.site" target="_blank" rel="noopener"
              >{{ fill(text.site, { work: credit.work }) }}</a
            >
          </template>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Play, Square } from '@lucide/vue';
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import Button from '../../atoms/button/Button.vue';
import SoundToggle from '../../atoms/sound-toggle/SoundToggle.vue';
import type {
  SoundMapEmits,
  SoundMapEntry,
  SoundMapLabels,
  SoundMapProps,
  SoundMapSequence,
} from './SoundMap.types';

const DEFAULT_LABELS: SoundMapLabels = {
  mute: 'Mute sounds',
  unmute: 'Unmute sounds',
  playAll: 'Play all in sequence',
  stop: 'Stop the sequence',
  play: 'Play',
  playGroup: 'Play the group',
  playSteps: 'Play the {count} steps',
  volume: 'Volume',
  reducedMotion: 'Reduced motion',
  playing: 'Playing {index} of {total}: {label}',
  idle: 'One sound every {seconds} seconds, from top to bottom. The first click lets the sound out.',
  played: 'Played: {label}',
  silent: '{label} stayed silent: {reason}',
  silentStep: 'Silent on purpose',
  gesture: 'gesture',
  milestone: 'milestone',
  onScreen: 'On screen:',
  sequences: 'Step by step',
  silences: 'Silent on purpose',
  credits: 'Credits',
  soundsBy: 'Sounds created by',
  soundsIn: 'in',
  site: "{work}'s site",
  reasons: {
    'before-first-interaction': 'nothing plays before the first click',
    muted: 'the sound is muted',
    'volume-zero': 'the volume is at zero',
    'microphone-open': 'a microphone is listening',
    'reduced-motion': 'gestures stay quiet with reduced motion',
    repeated: 'it has just played',
    'unknown-movement': 'it is not in the map',
  },
};

/** The run of "Play all". Groups are `g0`, `g1`…; sequences `s0`, `s1`… */
const ALL = 'all';

interface Section {
  key: string;
  title?: string;
  description?: string;
  entries: SoundMapEntry[];
}

/** One beat of a run: what to highlight, what to play (nothing: a silent step) and its name. */
interface Beat {
  key: string;
  movement?: string;
  label: string;
}

const props = withDefaults(defineProps<SoundMapProps>(), {
  groups: () => [],
  sequences: () => [],
  silences: () => [],
  credits: () => [],
  layout: 'list',
  interval: 2000,
  stepInterval: 1200,
  headingLevel: 2,
  // Left unbound, the switch does not show: no boolean casting to `false`.
  reducedMotion: undefined,
  labels: () => ({}),
});
const emit = defineEmits<SoundMapEmits>();

const uid = useId();
const root = ref<HTMLElement | null>(null);

const text = computed(
  (): SoundMapLabels => ({
    ...DEFAULT_LABELS,
    ...props.labels,
    reasons: { ...DEFAULT_LABELS.reasons, ...props.labels.reasons },
  })
);
const heading = computed(() => `h${props.headingLevel}`);
const subheading = computed(() => `h${props.headingLevel + 1}`);

/** Puts values in a text: `{name}` becomes the value of `name`. */
function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in values ? String(values[name]) : match
  );
}

const entryByMovement = computed(() => new Map(props.entries.map(e => [e.movement, e])));
const labelOf = (entry: SoundMapEntry): string => entry.label ?? entry.movement;
const labelOfMovement = (movement: string): string => {
  const entry = entryByMovement.value.get(movement);
  return entry ? labelOf(entry) : movement;
};

const sections = computed((): Section[] => {
  const grouped = new Set(props.groups.flatMap(group => group.movements));
  const list: Section[] = props.groups.map((group, g) => ({
    key: `g${g}`,
    title: group.title,
    description: group.description,
    entries: group.movements.flatMap(m => entryByMovement.value.get(m) ?? []),
  }));
  const rest = props.entries.filter(entry => !grouped.has(entry.movement));
  if (rest.length > 0) list.push({ key: 'rest', entries: rest });
  return list;
});

const keyOf = (section: Section, entry: SoundMapEntry): string =>
  `${section.key}:${entry.movement}`;
const itemsOf = (section: Section): Beat[] =>
  section.entries.map(entry => ({
    key: keyOf(section, entry),
    movement: entry.movement,
    label: labelOf(entry),
  }));
const allItems = computed(() => sections.value.flatMap(itemsOf));
const sequenceId = (s: number): string => `s${s}`;
const stepsOf = (sequence: SoundMapSequence, s: number): Beat[] =>
  sequence.steps.map((step, i) => ({
    key: `${sequenceId(s)}:${i}`,
    movement: step.movement,
    label: step.caption,
  }));

// The volume, followed from the layer (the mute state is the toggle's).
const volume = ref(props.sounds.preferences().volume);
let unsubscribe: (() => void) | undefined;
watch(
  () => props.sounds,
  sounds => {
    unsubscribe?.();
    volume.value = sounds.preferences().volume;
    unsubscribe = sounds.subscribe(preferences => {
      volume.value = preferences.volume;
    });
  },
  { immediate: true }
);
const percent = computed(() => Math.round(volume.value * 100));
function setVolume(event: Event): void {
  props.sounds.setVolume(Number((event.target as HTMLInputElement).value));
}

function setReducedMotion(event: Event): void {
  emit('update:reducedMotion', (event.target as HTMLInputElement).checked);
}

const status = ref(fill(text.value.idle, { seconds: props.interval / 1000 }));
const current = ref<string | null>(null);
const running = ref<string | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

const isRunning = (id: string): boolean => running.value === id;

/** Plays one movement and says what happened. */
function sound(movement: string, label: string): string | undefined {
  const result = props.sounds.play(movement);
  emit('play', movement, result);
  if (result.kind === 'played') return undefined;
  return fill(text.value.silent, {
    label,
    reason: text.value.reasons[result.reason] ?? result.reason,
  });
}

const prefersLessMotion = (): boolean =>
  props.reducedMotion ??
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ??
  false;

/** Keeps the beat that sounds in view: smoothly, or at once with reduced motion. */
function reveal(key: string): void {
  const element = [...(root.value?.querySelectorAll<HTMLElement>('[data-key]') ?? [])].find(
    candidate => candidate.dataset.key === key
  );
  element?.scrollIntoView?.({
    block: 'nearest',
    behavior: prefersLessMotion() ? 'auto' : 'smooth',
  });
}

function stop(): void {
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
  running.value = null;
  current.value = null;
}

function beat(id: string, items: Beat[], index: number, every: number): void {
  const item = items[index];
  if (running.value !== id || item === undefined) {
    stop();
    return;
  }
  current.value = item.key;
  reveal(item.key);
  const playing = fill(text.value.playing, {
    index: index + 1,
    total: items.length,
    label: item.label,
  });
  const silence = item.movement ? sound(item.movement, item.label) : text.value.silentStep;
  status.value = silence ? `${playing} · ${silence}` : playing;
  timer = setTimeout(() => beat(id, items, index + 1, every), every);
}

/** Plays the items one after the other, one every `every` ms; another start stops this one. */
function start(id: string, items: Beat[], every: number): void {
  stop();
  if (items.length === 0) return;
  running.value = id;
  beat(id, items, 0, every);
}

function playOne(key: string, entry: SoundMapEntry): void {
  stop();
  current.value = key;
  const label = labelOf(entry);
  status.value = sound(entry.movement, label) ?? fill(text.value.played, { label });
}

onBeforeUnmount(() => {
  stop();
  unsubscribe?.();
});
</script>

<style scoped lang="scss">
$ink: var(--storytype-sound-map-ink, #111827);
$muted: var(--storytype-sound-map-muted, #4b5468);
$line: var(--storytype-sound-map-line, #e3e6ef);
$surface: var(--storytype-sound-map-surface, #ffffff);
$accent: var(--storytype-sound-map-accent, #2c3f91);
$playing: var(--storytype-sound-map-playing-bg, #eef0fb);
$font: var(--storytype-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);

.storytype-sound-map {
  display: grid;
  gap: 24px;
  color: $ink;
  font-family: $font;

  p {
    margin: 0;
  }

  &__bar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: grid;
    gap: 8px;
    padding: 12px 0;
    background: $surface;
    border-bottom: 1px solid $line;
  }

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 16px;
  }

  &__volume,
  &__check {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font: 500 14px/1.3 $font;
  }

  &__volume input {
    width: 120px;
    accent-color: $accent;
  }

  &__check input {
    width: 18px;
    height: 18px;
    accent-color: $accent;
  }

  &__percent {
    min-width: 3.2em;
    font-variant-numeric: tabular-nums;
    color: $muted;
  }

  &__status {
    min-height: 1.4em;
    font: 400 14px/1.4 $font;
    color: $muted;
  }

  &__group {
    display: grid;
    gap: 12px;
  }

  &__group-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
  }

  &__title {
    margin: 0;
    font: 750 22px/1.2 $font;
    letter-spacing: -0.01em;
  }

  &__subtitle {
    margin: 0;
    font: 700 17px/1.25 $font;
  }

  &__description {
    max-width: 64ch;
    font: 400 15px/1.5 $font;
    color: $muted;
  }

  &__rows,
  &__steps {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__rows--grid {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
  }

  &__row {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 12px;
    align-items: start;
    padding: 12px 14px;
    border: 1px solid $line;
    border-radius: 14px;
    background: $surface;
    transition:
      background-color 0.2s ease,
      box-shadow 0.2s ease;

    &--playing {
      background: $playing;
      box-shadow: inset 4px 0 0 $accent;
    }
  }

  &__text {
    display: grid;
    gap: 4px;
    min-width: 0;
  }

  &__top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
  }

  &__label {
    font: 650 16px/1.3 $font;
  }

  &__chip {
    padding: 1px 8px;
    border: 1px solid currentColor;
    border-radius: 999px;
    font: 700 11px/1.5 $font;
    letter-spacing: 0.05em;
    text-transform: uppercase;

    &--gesture {
      color: var(--storytype-sound-map-gesture, #4b5468);
    }

    &--milestone {
      color: var(--storytype-sound-map-milestone, #9a3412);
    }
  }

  &__id {
    font: 500 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
    color: $muted;
  }

  &__where,
  &__cue {
    font: 400 14px/1.45 $font;
    color: $muted;
  }

  &__cue span {
    font-weight: 600;
  }

  &__intent {
    font: 400 15px/1.5 $font;
  }

  &__sequences {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 12px;
  }

  &__sequence {
    display: grid;
    align-content: start;
    gap: 10px;
    min-width: 0;
    padding: 14px;
    border: 1px solid $line;
    border-radius: 16px;
    background: $surface;
  }

  &__step {
    display: grid;
    grid-template-columns: 26px 1fr;
    gap: 2px 10px;
    padding: 8px 10px;
    border: 1px solid transparent;
    border-radius: 10px;
    transition:
      background-color 0.2s ease,
      border-color 0.2s ease;

    &--playing {
      border-color: $accent;
      background: $playing;
    }
  }

  &__number {
    grid-row: span 2;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    font: 700 13px/1 $font;
    color: var(--storytype-sound-map-on-accent, #ffffff);
    background: $accent;
  }

  &__caption {
    font: 400 14px/1.4 $font;
  }

  &__step-sound {
    font: 400 12px/1.4 $font;
    color: $muted;

    &--silent {
      font-style: italic;
    }
  }

  &__silences {
    display: grid;
    gap: 10px;
    margin: 0;

    div {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
    }

    dt {
      font: 650 15px/1.4 $font;
    }

    dd {
      margin: 0;
      font: 400 14px/1.5 $font;
      color: $muted;
    }
  }

  &__credits {
    ul {
      display: grid;
      gap: 6px;
      margin: 0;
      padding: 12px 14px;
      border-left: 4px solid $accent;
      border-radius: 10px;
      list-style: none;
      background: $playing;
    }

    li {
      font: 400 14px/1.55 $font;
    }

    a {
      color: $accent;
      font-weight: 600;
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .storytype-sound-map__row,
  .storytype-sound-map__step {
    transition: none;
  }
}
</style>
