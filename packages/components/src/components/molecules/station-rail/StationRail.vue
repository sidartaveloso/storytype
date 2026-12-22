<template>
  <ol
    ref="root"
    class="storytype-station-rail"
    :style="{ gridTemplateColumns: `repeat(${stations.length}, minmax(0, 1fr))` }"
    :aria-label="ariaLabel ?? text.rail(useCaseTitle)"
  >
    <li
      v-for="stop in stops"
      :key="stop.index"
      class="storytype-station-rail__stop"
      :class="`storytype-station-rail__stop--${stop.state}`"
    >
      <StationMarker :index="stop.index" :state="stop.state" :hint="stop.hint" />
      <span class="storytype-uc-sr-only">{{ stop.hint }}</span>
      <span class="storytype-station-rail__chips">
        <StoryChip
          v-for="story in stop.stories"
          :key="story.id"
          :story="story"
          :marked="markedBadge !== undefined && story.badges.includes(markedBadge)"
          :lit="lighting && litStories.includes(story.id)"
          :dimmed="lighting && !litStories.includes(story.id)"
          @mouseenter="emit('chipEnter', story, $event.currentTarget as HTMLElement)"
          @mouseleave="emit('chipLeave', story)"
          @focus="emit('chipFocus', story, $event.currentTarget as HTMLElement)"
          @blur="emit('chipBlur', story)"
          @click="emit('chipClick', story, $event as MouseEvent)"
        />
      </span>
    </li>
  </ol>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, ref } from 'vue';
import { railOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { RailStop } from '../../../utils/use-case-view/use-case-view.types';
import StationMarker from '../../atoms/station-marker/StationMarker.vue';
import StoryChip from '../../atoms/story-chip/StoryChip.vue';
import type { StationRailEmits, StationRailExposed, StationRailProps } from './StationRail.types';

const props = withDefaults(defineProps<StationRailProps>(), {
  markedBadge: undefined,
  litStories: () => [],
  ariaLabel: undefined,
  labels: undefined,
});

const emit = defineEmits<StationRailEmits>();

const root = ref<HTMLOListElement | null>(null);
const text = computed(() => useCaseLabels(props.labels));
const lighting = computed(() => props.litStories.length > 0);

/** What a stop says: how many stories are stopped there, or how many passed. */
const sayOf = (stop: RailStop): string => {
  if (stop.state === 'occupied') return text.value.storiesStopped(stop.stories.length);
  if (stop.state === 'passed') return text.value.allPassed;
  if (stop.state === 'partial') return text.value.somePassed(stop.passed, stop.total);
  return text.value.noneArrived;
};

const stops = computed(() =>
  railOf(props.stories, props.stations.length).map(stop => ({
    ...stop,
    hint: `${props.stations[stop.index]?.label ?? ''}: ${sayOf(stop)}`,
  }))
);

const markerCenters = (): number[] =>
  [...(root.value?.querySelectorAll('.storytype-station-marker') ?? [])].map(marker => {
    const box = marker.getBoundingClientRect();
    return box.left + box.width / 2;
  });

defineExpose<StationRailExposed>({ markerCenters });
</script>

<style scoped>
.storytype-station-rail {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  align-items: start;
}

.storytype-station-rail__stop {
  position: relative;
  min-height: 58px;
  padding-top: 2px;
}

.storytype-station-rail__stop::before {
  content: '';
  position: absolute;
  top: 13px;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--storytype-uc-line);
}

.storytype-station-rail__stop--passed::before {
  background: var(--storytype-uc-done);
}

.storytype-station-rail__stop--partial::before {
  background: repeating-linear-gradient(
    90deg,
    var(--storytype-uc-done) 0 8px,
    var(--storytype-uc-line) 8px 14px
  );
}

.storytype-station-rail__stop:last-child::before {
  right: calc(100% - 13px);
}

.storytype-station-rail__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
  padding-right: 6px;
}

@media (max-width: 860px) {
  .storytype-station-rail {
    margin-top: 8px;
  }
}

@container storytype-scenario (max-width: 760px) {
  .storytype-station-rail {
    margin-top: 8px;
  }
}
</style>
