<template>
  <!-- biome-ignore format: the whitespace between the inline pieces shows -->
  <p class="storytype-station-legend">
    <span><span class="storytype-station-legend__dot storytype-station-legend__dot--occupied"></span>{{ l.legendOccupied }}</span>
    <span><span class="storytype-station-legend__dot storytype-station-legend__dot--passed"></span>{{ l.legendPassed }}</span>
    <span><span class="storytype-station-legend__dot storytype-station-legend__dot--ahead"></span>{{ l.legendNotReached }}</span>
    <span v-if="showAhead" class="storytype-station-legend__chip"><StoryChip :story="{ id: 'legend-ahead', shortId: sample, title: '', ahead: true }" aria-hidden="true" tabindex="-1" @click="stay" />{{ ` ${l.legendAhead}` }}</span>
    <span v-if="showMarked" class="storytype-station-legend__chip"><StoryChip :story="{ id: 'legend-marked', shortId: sample, title: '' }" marked aria-hidden="true" tabindex="-1" @click="stay" />{{ ` ${l.legendBadged}` }}</span>
  </p>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import StoryChip from '../../atoms/story-chip/StoryChip.vue';
import type { StationLegendProps } from './StationLegend.types';

const props = withDefaults(defineProps<StationLegendProps>(), {
  labels: undefined,
  showAhead: true,
  showMarked: true,
  sample: '07',
});

const l = computed(() => useCaseLabels(props.labels));
/** The sample chips are links: they must lead nowhere. */
const stay = (event: Event): void => event.preventDefault();
</script>

<style scoped>
.storytype-station-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  align-items: center;
  margin: 10px 0 0;
  font-family: var(--storytype-uc-font);
  font-size: 13px;
  line-height: 1.5;
  color: var(--storytype-uc-muted);
}

.storytype-station-legend__dot {
  box-sizing: border-box;
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  vertical-align: -2px;
  margin-right: 4px;
  border: 2px solid;
}

.storytype-station-legend__dot--occupied {
  background: var(--storytype-uc-primary);
  border-color: var(--storytype-uc-primary);
}

.storytype-station-legend__dot--passed {
  background: var(--storytype-uc-done);
  border-color: var(--storytype-uc-done);
}

.storytype-station-legend__dot--ahead {
  background: var(--storytype-uc-surface);
  border: 2px dashed var(--storytype-uc-muted);
}

.storytype-station-legend__chip :deep(.storytype-story-chip) {
  cursor: default;
}
</style>
