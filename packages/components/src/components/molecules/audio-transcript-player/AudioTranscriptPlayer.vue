<template>
  <section class="storytype-audio-transcript-player" :aria-label="text.player">
    <audio
      ref="audio"
      :src="src"
      preload="metadata"
      @loadedmetadata="onMetadata"
      @timeupdate="onTime"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
    />
    <div class="storytype-audio-transcript-player__controls">
      <Button
        variant="primary"
        :icon="playing ? Pause : Play"
        :aria-label="playing ? text.pause : text.play"
        @click="playing ? pause() : play()"
      />
      <Button
        :icon="RotateCcw"
        variant="ghost"
        :aria-label="text.back(skip)"
        @click="seek(time - skip, true)"
      />
      <Button
        :icon="RotateCw"
        variant="ghost"
        :aria-label="text.forward(skip)"
        @click="seek(time + skip, true)"
      />
      <Button size="sm" variant="ghost" :aria-label="text.speed(rate)" @click="nextSpeed"
        >{{ rate }}×</Button
      >
      <span class="storytype-audio-transcript-player__time">
        {{ formatTime(time) }}<template v-if="duration > 0"> / {{ formatTime(duration) }}</template>
      </span>
    </div>
    <input
      class="storytype-audio-transcript-player__progress"
      type="range"
      min="0"
      :max="duration || 0"
      step="0.1"
      :value="time"
      :aria-label="text.position"
      :aria-valuetext="formatTime(time)"
      @input="seek(Number(($event.target as HTMLInputElement).value), true)"
    />
    <ol
      ref="list"
      class="storytype-audio-transcript-player__transcript"
      :aria-label="text.transcript"
    >
      <li v-for="(line, index) in lines" :key="line.id" :data-line="line.id">
        <button
          type="button"
          class="storytype-audio-transcript-player__line"
          :class="{
            'storytype-audio-transcript-player__line--current': line.id === playingLine,
            'storytype-audio-transcript-player__line--said': index < currentIndex,
          }"
          :aria-current="line.id === playingLine ? 'true' : undefined"
          :aria-label="`${text.playFrom(formatTime(line.start))}: ${line.speaker ? `${line.speaker}, ` : ''}${line.text}`"
          @click="fromLine(line)"
        >
          <slot
            name="line"
            :line="line"
            :current="line.id === playingLine"
            :said="index < currentIndex"
          >
            <span v-if="line.speaker" class="storytype-audio-transcript-player__speaker"
              >{{ line.speaker }}</span
            >
            <span class="storytype-audio-transcript-player__text">{{ line.text }}</span>
          </slot>
        </button>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import { Pause, Play, RotateCcw, RotateCw } from '@lucide/vue';
import { computed, nextTick, ref, watch } from 'vue';
import { itemAtTime } from '../../../utils/reading-focus/reading-focus';
import Button from '../../atoms/button/Button.vue';
import {
  type AudioTranscriptPlayerEmits,
  type AudioTranscriptPlayerExposed,
  type AudioTranscriptPlayerLabels,
  type AudioTranscriptPlayerProps,
  DEFAULT_AUDIO_TRANSCRIPT_PLAYER_LABELS,
  formatTime,
  type TranscriptLine,
} from './AudioTranscriptPlayer.types';

const props = withDefaults(defineProps<AudioTranscriptPlayerProps>(), {
  current: undefined,
  initialTime: 0,
  skip: 15,
  speeds: () => [1, 1.25, 1.5, 0.75],
  labels: () => ({}),
});
const emit = defineEmits<AudioTranscriptPlayerEmits>();

const audio = ref<HTMLAudioElement>();
const list = ref<HTMLOListElement>();
const time = ref(props.initialTime);
const duration = ref(0);
const playing = ref(false);
const rate = ref(props.speeds[0] ?? 1);

const text = computed(
  (): AudioTranscriptPlayerLabels => ({
    ...DEFAULT_AUDIO_TRANSCRIPT_PLAYER_LABELS,
    ...props.labels,
  })
);
const playingLine = computed(() => itemAtTime(props.lines, time.value));
const currentIndex = computed(() => props.lines.findIndex(line => line.id === playingLine.value));

watch(playingLine, id => {
  if (id !== props.current) emit('update:current', id);
  if (playing.value) nextTick(centerCurrentLine);
});

// Someone outside picked a line (the navigation, the guide): the audio goes there.
watch(
  () => props.current,
  id => {
    if (!id || id === playingLine.value) return;
    const line = props.lines.find(candidate => candidate.id === id);
    if (line) seek(line.start, false);
  }
);

function onMetadata(): void {
  const element = audio.value;
  if (!element) return;
  duration.value = Number.isFinite(element.duration) ? element.duration : 0;
  if (props.initialTime > 0) element.currentTime = props.initialTime;
  element.playbackRate = rate.value;
}

function onTime(): void {
  time.value = audio.value?.currentTime ?? time.value;
  emit('time', time.value);
}

function onPlay(): void {
  playing.value = true;
  emit('play');
}

function onPause(): void {
  playing.value = false;
  emit('pause');
}

function onEnded(): void {
  playing.value = false;
  emit('ended');
}

function play(): void {
  // A browser that refuses (no gesture yet) leaves it paused; nothing to undo.
  audio.value?.play()?.catch(() => undefined);
}

function pause(): void {
  audio.value?.pause();
}

function seek(seconds: number, byThePerson = false): void {
  const end = duration.value > 0 ? duration.value : Number.POSITIVE_INFINITY;
  const target = Math.min(Math.max(0, seconds), end);
  time.value = target;
  if (audio.value) audio.value.currentTime = target;
  emit('time', target);
  if (byThePerson) emit('seek', target);
}

function fromLine(line: TranscriptLine): void {
  seek(line.start, true);
  play();
}

function nextSpeed(): void {
  const index = props.speeds.indexOf(rate.value);
  rate.value = props.speeds[(index + 1) % props.speeds.length] ?? 1;
  if (audio.value) audio.value.playbackRate = rate.value;
}

/** Brings the line playing to the middle of the transcript, scrolling only the transcript. */
function centerCurrentLine(): void {
  const box = list.value;
  const id = playingLine.value;
  if (!box || !id) return;
  const row = box.querySelector<HTMLElement>(`[data-line="${CSS.escape(id)}"]`);
  if (!row) return;
  box.scrollTop = row.offsetTop - box.offsetTop - (box.clientHeight - row.offsetHeight) / 2;
}

defineExpose<AudioTranscriptPlayerExposed>({ play, pause, seek: seconds => seek(seconds, false) });
</script>

<style scoped lang="scss">
.storytype-audio-transcript-player {
  display: grid;
  gap: 12px;

  &__controls {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  &__time {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
    font-size: 0.875rem;
    color: var(--storytype-audio-transcript-player-muted, #4b5468);
  }

  &__progress {
    width: 100%;
    accent-color: var(--storytype-audio-transcript-player-accent, #2563eb);
  }

  &__transcript {
    display: grid;
    gap: 2px;
    max-height: var(--storytype-audio-transcript-player-height, 440px);
    margin: 0;
    padding: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
    scroll-behavior: smooth;

    @media (prefers-reduced-motion: reduce) {
      scroll-behavior: auto;
    }
  }

  &__line {
    display: grid;
    gap: 2px;
    width: 100%;
    padding: 10px 12px;
    border: 0;
    border-left: 3px solid transparent;
    border-radius: 8px;
    background: none;
    font: inherit;
    line-height: 1.55;
    text-align: left;
    color: var(--storytype-audio-transcript-player-color, #1f2937);
    cursor: pointer;

    &:hover {
      background: var(--storytype-audio-transcript-player-hover, rgba(37, 99, 235, 0.06));
    }

    &:focus-visible {
      outline: 2px solid var(--storytype-audio-transcript-player-accent, #2563eb);
      outline-offset: -2px;
    }

    &--said {
      color: var(--storytype-audio-transcript-player-said, #6b7280);
    }

    &--current {
      border-left-color: var(--storytype-audio-transcript-player-accent, #2563eb);
      background: var(--storytype-audio-transcript-player-current, rgba(37, 99, 235, 0.1));
      color: var(--storytype-audio-transcript-player-color, #1f2937);
    }
  }

  &__speaker {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--storytype-audio-transcript-player-speaker, #1e40af);
  }
}
</style>
