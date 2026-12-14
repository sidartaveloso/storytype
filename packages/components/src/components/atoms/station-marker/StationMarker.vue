<template>
  <span
    class="storytype-station-marker"
    :class="`storytype-station-marker--${state}`"
    aria-hidden="true"
    :title="hint"
    >{{ mark }}</span
  >
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { markOf } from '../../../utils/use-case-view/use-case-view';
import type { StationMarkerProps } from './StationMarker.types';

const props = withDefaults(defineProps<StationMarkerProps>(), { hint: undefined });

const mark = computed(() => markOf({ index: props.index, state: props.state }));
</script>

<style scoped>
.storytype-station-marker {
  position: relative;
  display: inline-flex;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  background: var(--storytype-uc-surface);
  border: 2px dashed var(--storytype-uc-muted);
  color: var(--storytype-uc-muted);
}

.storytype-station-marker--passed {
  background: var(--storytype-uc-done);
  border: 2px solid var(--storytype-uc-done);
  color: var(--storytype-uc-surface);
}

.storytype-station-marker--partial {
  background: var(--storytype-uc-done-soft);
  border: 2px solid var(--storytype-uc-done);
  color: var(--storytype-uc-done);
}

.storytype-station-marker--occupied {
  background: var(--storytype-uc-primary);
  border: 2px solid var(--storytype-uc-primary);
  color: var(--storytype-uc-surface);
}
</style>
