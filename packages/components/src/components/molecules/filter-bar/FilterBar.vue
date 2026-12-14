<template>
  <div class="storytype-filter-bar">
    <fieldset
      class="storytype-filter-bar__choice"
      :class="{ 'storytype-filter-bar__choice--discreet': discreet }"
    >
      <legend>{{ l.filterBy }}</legend>
      <Button
        v-for="(station, index) in stations"
        :key="`station-${station.id}`"
        class="storytype-filter-bar__pill"
        data-kind="station"
        :data-value="index"
        :pressed="isOn({ kind: 'station', value: index })"
        @click="toggle({ kind: 'station', value: index })"
        >{{ `${index + 1}. ${station.label} (${stationCount(index)})` }}</Button
      >
      <Button
        v-for="badge in badges"
        :key="`badge-${badge.id}`"
        class="storytype-filter-bar__pill"
        data-kind="badge"
        :data-value="badge.id"
        :pressed="isOn({ kind: 'badge', value: badge.id })"
        @click="toggle({ kind: 'badge', value: badge.id })"
        >{{ `${badge.label} (${badgeCount(badge.id)})` }}</Button
      >
    </fieldset>
    <p class="storytype-filter-bar__active">
      <Button
        v-if="filter !== null"
        variant="primary"
        class="storytype-filter-bar__show-all"
        @click="filter = null"
        >{{ l.showAll }}</Button
      >
    </p>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { UseCaseFilter } from '../../../utils/use-case-view/use-case-view.types';
import Button from '../../atoms/button/Button.vue';
import type { FilterBarProps } from './FilterBar.types';

const props = withDefaults(defineProps<FilterBarProps>(), {
  discreet: true,
  labels: undefined,
});

const filter = defineModel<UseCaseFilter>('filter', { default: null });
const l = computed(() => useCaseLabels(props.labels));

const stationCount = (index: number): number =>
  props.stories.filter(story => story.station === index && !story.offLine).length;
const badgeCount = (id: string): number =>
  props.stories.filter(story => story.badges.includes(id)).length;

const isOn = (candidate: NonNullable<UseCaseFilter>): boolean =>
  filter.value !== null &&
  filter.value.kind === candidate.kind &&
  filter.value.value === candidate.value;

const toggle = (candidate: NonNullable<UseCaseFilter>): void => {
  filter.value = isOn(candidate) ? null : candidate;
};
</script>

<style scoped>
.storytype-filter-bar {
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-filter-bar__choice {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.storytype-filter-bar__choice legend {
  padding: 0;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
}

.storytype-filter-bar__choice--discreet:not(:focus-within) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* The Button atom, restyled as the pills of the page. */
.storytype-filter-bar .storytype-filter-bar__pill,
.storytype-filter-bar .storytype-filter-bar__show-all {
  --storytype-button-height: auto;
  --storytype-button-radius: 999px;
  --storytype-button-font-family: var(--storytype-uc-font);
  --storytype-button-font-size: 13px;
  --storytype-button-letter-spacing: normal;
  --storytype-button-focus-color: var(--storytype-uc-alert);
  padding: 4px 12px;
  line-height: 1.5;
}

.storytype-filter-bar .storytype-filter-bar__pill {
  --storytype-button-border-color: var(--storytype-uc-line);
  --storytype-button-bg: var(--storytype-uc-surface);
  --storytype-button-hover-bg: var(--storytype-uc-surface);
  --storytype-button-color: var(--storytype-uc-text);
  --storytype-button-font-weight: 400;
  --storytype-button-pressed-bg: var(--storytype-uc-primary);
  --storytype-button-pressed-border-color: var(--storytype-uc-primary);
  --storytype-button-pressed-color: var(--storytype-uc-surface);
}

.storytype-filter-bar .storytype-filter-bar__pill[aria-pressed='true'],
.storytype-filter-bar .storytype-filter-bar__show-all {
  font-weight: 600;
}

.storytype-filter-bar .storytype-filter-bar__show-all {
  --storytype-button-primary-bg: var(--storytype-uc-primary);
  --storytype-button-primary-hover-bg: var(--storytype-uc-primary);
  --storytype-button-primary-color: var(--storytype-uc-surface);
}

.storytype-filter-bar .storytype-filter-bar__pill:focus-visible,
.storytype-filter-bar .storytype-filter-bar__show-all:focus-visible {
  outline-width: 3px;
}

.storytype-filter-bar__active {
  margin: 8px 0 0;
}
</style>
