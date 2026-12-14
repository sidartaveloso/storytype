<template>
  <svg
    class="storytype-station-map"
    :viewBox="`0 0 ${width} ${height}`"
    :role="drawingRole"
    :aria-labelledby="`${id}-title`"
    :aria-describedby="`${id}-desc`"
  >
    <title :id="`${id}-title`">{{ l.mapTitle }}</title>
    <desc :id="`${id}-desc`">{{ description }}</desc>
    <path class="storytype-station-map__road-back" :d="road" />
    <path class="storytype-station-map__road" :d="road" />
    <!-- biome-ignore format: the texts of the SVG keep no padding -->
    <!-- biome-ignore lint/a11y/useSemanticElements: an SVG group cannot be a <button> -->
    <g
      v-for="stop in stops"
      :key="stop.index"
      class="storytype-station-map__station"
      :class="[
        `storytype-station-map__station--${stop.state}`,
        { 'storytype-station-map__station--selected': stop.index === selected },
      ]"
      :data-station="stop.index"
      role="button"
      tabindex="0"
      :aria-label="l.mapStation(stop.index + 1, labelOf(stop.index), stop.count)"
      :aria-pressed="stop.index === selected"
      @click="emit('select', stop.index)"
      @keydown.enter.prevent="emit('select', stop.index)"
      @keydown.space.prevent="emit('select', stop.index)"
    >
      <title>{{ `${stations[stop.index]?.description ?? ''} ${l.mapHint}` }}</title>
      <circle :cx="stop.x" :cy="stop.y" :r="stop.radius" />
      <text class="storytype-station-map__count" :x="stop.x" :y="stop.y + 7" text-anchor="middle">{{ stop.count }}</text>
      <text
        class="storytype-station-map__order"
        :x="stop.x - stop.radius - 6"
        :y="stop.y - stop.radius + 2"
        text-anchor="end"
      >{{ stop.index + 1 }}</text>
      <text
        class="storytype-station-map__name"
        :x="stop.x"
        :y="stop.y + stop.radius + 22"
        text-anchor="middle"
      >{{ labelOf(stop.index) }}</text>
      <text
        v-if="notes[stop.index]"
        class="storytype-station-map__note"
        :x="stop.x"
        :y="stop.y + stop.radius + 40"
        text-anchor="middle"
      >{{ notes[stop.index] }}</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { MAP_SIZE, mapOf, roadOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { StationMapEmits, StationMapProps } from './StationMap.types';

const props = withDefaults(defineProps<StationMapProps>(), {
  selected: null,
  notes: () => ({}),
  width: MAP_SIZE.width,
  height: MAP_SIZE.height,
  maxGap: MAP_SIZE.maxGap,
  labels: undefined,
});

const emit = defineEmits<StationMapEmits>();
/** A named group of buttons: an `img` cannot hold focusable stations (axe `nested-interactive`). */
const drawingRole = 'group';
const id = useId();
const l = computed(() => useCaseLabels(props.labels));

const stops = computed(() =>
  mapOf(props.stories, props.stations.length, {
    width: props.width,
    height: props.height,
    maxGap: props.maxGap,
  })
);
const road = computed(() => roadOf(stops.value));
const labelOf = (index: number): string => props.stations[index]?.label ?? '';
const description = computed(() =>
  stops.value
    .map(stop => l.value.mapStation(stop.index + 1, labelOf(stop.index), stop.count))
    .join(' ')
);
</script>

<style scoped>
.storytype-station-map {
  width: 100%;
  height: auto;
  display: block;
  margin-top: 8px;
  font-family: var(--storytype-uc-font);
}

.storytype-station-map__road-back {
  fill: none;
  stroke: var(--storytype-uc-line);
  stroke-width: 26;
  stroke-linecap: round;
}

.storytype-station-map__road {
  fill: none;
  stroke: var(--storytype-uc-surface);
  stroke-width: 3;
  stroke-dasharray: 2 12;
  stroke-linecap: round;
}

.storytype-station-map__station {
  cursor: pointer;
}

.storytype-station-map__station:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-station-map__station circle {
  fill: var(--storytype-uc-surface);
  stroke: var(--storytype-uc-muted);
  stroke-width: 3;
  stroke-dasharray: 5 5;
}

.storytype-station-map__station--occupied circle {
  fill: var(--storytype-uc-primary);
  stroke: var(--storytype-uc-primary);
  stroke-dasharray: none;
}

.storytype-station-map__station--passed circle {
  fill: var(--storytype-uc-done-soft);
  stroke: var(--storytype-uc-done);
  stroke-dasharray: none;
}

.storytype-station-map__count {
  font-size: 20px;
  font-weight: 700;
  fill: var(--storytype-uc-muted);
}

.storytype-station-map__station--occupied .storytype-station-map__count {
  fill: var(--storytype-uc-surface);
}

.storytype-station-map__station--passed .storytype-station-map__count {
  fill: var(--storytype-uc-done);
}

.storytype-station-map__name {
  font-size: 15px;
  font-weight: 600;
  fill: var(--storytype-uc-text);
}

.storytype-station-map__note {
  font-size: 12px;
  fill: var(--storytype-uc-ongoing);
  font-weight: 600;
}

.storytype-station-map__order {
  font-size: 13px;
  font-weight: 700;
  fill: var(--storytype-uc-muted);
}

.storytype-station-map__station--selected circle {
  stroke: var(--storytype-uc-alert);
  stroke-width: 5;
  stroke-dasharray: none;
}
</style>
