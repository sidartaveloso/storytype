<template>
  <div class="storytype-playback-controls" role="group" :aria-label="text.group">
    <Button
      :icon="ChevronLeft"
      :aria-label="text.previous"
      :disabled="closed || index === 0"
      @click="emit('command', 'previous')"
    />
    <Button
      variant="primary"
      :icon="main.icon"
      :disabled="closed"
      @click="emit('command', main.command)"
    >
      {{ text[main.command] }}
    </Button>
    <Button
      :icon="ChevronRight"
      :aria-label="text.next"
      :disabled="closed || index >= total - 1"
      @click="emit('command', 'next')"
    />
    <span class="storytype-playback-controls__position" aria-live="polite">{{ position }}</span>
  </div>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from '@lucide/vue';
import { computed } from 'vue';
import Button from '../../atoms/button/Button.vue';
import type { IconComponent } from '../../atoms/icon/Icon.types';
import type {
  PlaybackCommand,
  PlaybackControlsEmits,
  PlaybackControlsLabels,
  PlaybackControlsProps,
} from './PlaybackControls.types';

const DEFAULT_LABELS: PlaybackControlsLabels = {
  group: 'Playback',
  previous: 'Previous',
  next: 'Next',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  replay: 'Replay',
};

const props = withDefaults(defineProps<PlaybackControlsProps>(), {
  labels: () => ({}),
  formatPosition: (current: number, total: number) => `${current} of ${total}`,
});
const emit = defineEmits<PlaybackControlsEmits>();

const text = computed((): PlaybackControlsLabels => ({ ...DEFAULT_LABELS, ...props.labels }));
const closed = computed(() => props.state === 'closed');
const position = computed(() => props.formatPosition(props.index + 1, props.total));

const main = computed((): { command: PlaybackCommand; icon: IconComponent } => {
  switch (props.state) {
    case 'playing':
      return { command: 'pause', icon: Pause };
    case 'paused':
      return { command: 'resume', icon: Play };
    case 'finished':
      return { command: 'replay', icon: RotateCcw };
    default:
      return { command: 'start', icon: Play };
  }
});
</script>

<style scoped lang="scss">
/* Overridable from any ancestor or from the group itself. */
$position-color: var(--storytype-playback-controls-position-color, #4a5372);
$position-font-size: var(--storytype-playback-controls-position-font-size, 13px);
$position-font-weight: var(--storytype-playback-controls-position-font-weight, 500);
$font-family: var(
  --storytype-playback-controls-font-family,
  system-ui,
  -apple-system,
  'Segoe UI',
  sans-serif
);

.storytype-playback-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  &__position {
    margin-left: 4px;
    color: $position-color;
    font: #{$position-font-weight} #{$position-font-size} / 1 #{$font-family};
  }
}
</style>
