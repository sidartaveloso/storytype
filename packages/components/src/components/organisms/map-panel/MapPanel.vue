<template>
  <section class="storytype-map-panel" :aria-labelledby="`${id}-title`">
    <h2 :id="`${id}-title`" class="storytype-map-panel__title storytype-uc-heading">
      {{ l.whereStoriesAre(inLine) }}
    </h2>
    <StationMap
      :stations="data.stations"
      :stories="data.stories"
      :selected="filter?.kind === 'station' ? filter.value : null"
      :notes="notes"
      :width="mapOptions.width"
      :height="mapOptions.height"
      :max-gap="mapOptions.maxGap"
      :labels="labels"
      @select="chooseStation"
    />
    <BranchMap
      v-if="data.branching"
      :station="data.stations[data.branching.station]?.label ?? ''"
      :stages="data.branching.stages"
      :stories="data.stories"
      :selected="filter?.kind === 'surface' ? filter.value : null"
      :labels="labels"
      @select="chooseSurface"
    />
    <StationLegend :labels="labels" :show-marked="markedBadge !== undefined" />
    <FilterBar
      :filter="filter"
      :stations="data.stations"
      :badges="data.badges"
      :stories="data.stories"
      :discreet="discreet"
      :labels="labels"
      @update:filter="choose"
    />
    <LineGuide
      :stations="data.stations"
      :badges="data.badges"
      :scenarios="data.scenarios"
      :provenance="data.provenance"
      :glossary="data.glossary"
      :no-priority="data.noPriority"
      :generated-at="data.generatedAt"
      :labels="labels"
    />
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { MAP_SIZE, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { UseCaseFilter } from '../../../utils/use-case-view/use-case-view.types';
import BranchMap from '../../molecules/branch-map/BranchMap.vue';
import FilterBar from '../../molecules/filter-bar/FilterBar.vue';
import LineGuide from '../../molecules/line-guide/LineGuide.vue';
import StationLegend from '../../molecules/station-legend/StationLegend.vue';
import StationMap from '../../molecules/station-map/StationMap.vue';
import type { MapPanelEmits, MapPanelProps } from './MapPanel.types';

const props = withDefaults(defineProps<MapPanelProps>(), {
  markedBadge: undefined,
  discreet: true,
  mapOptions: () => ({ ...MAP_SIZE }),
  labels: undefined,
});

const emit = defineEmits<MapPanelEmits>();
const filter = defineModel<UseCaseFilter>('filter', { default: null });
const id = useId();
const l = computed(() => useCaseLabels(props.labels));

const inLine = computed(() => props.data.stories.filter(story => !story.offLine).length);

const notes = computed(() => {
  const badge = props.markedBadge;
  const result: Record<number, string> = {};
  if (badge === undefined) return result;
  props.data.stations.forEach((_, index) => {
    const count = props.data.stories.filter(
      story => story.station === index && !story.offLine && story.badges.includes(badge)
    ).length;
    if (count > 0) result[index] = l.value.markedNote(count);
  });
  return result;
});

const choose = (next: UseCaseFilter): void => {
  filter.value = next;
  if (next !== null) emit('filtered', next);
};

const chooseSurface = (surface: string): void => {
  const on = filter.value?.kind === 'surface' && filter.value.value === surface;
  choose(on ? null : { kind: 'surface', value: surface });
};

const chooseStation = (index: number): void => {
  const on = filter.value?.kind === 'station' && filter.value.value === index;
  choose(on ? null : { kind: 'station', value: index });
};
</script>

<style scoped>
.storytype-map-panel {
  box-sizing: border-box;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
  padding: 16px;
  margin-top: 16px;
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-map-panel__title {
  font-size: 21px;
  margin: 0 0 4px;
}
</style>
