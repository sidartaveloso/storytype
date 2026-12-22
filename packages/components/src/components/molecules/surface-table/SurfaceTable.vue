<template>
  <section class="storytype-surface-table" :aria-labelledby="`${id}-title`">
    <h2 :id="`${id}-title`" class="storytype-surface-table__title storytype-uc-heading">
      {{ l.surfacesTitle }}
    </h2>
    <p class="storytype-surface-table__lead">{{ l.surfacesLead }}</p>
    <div class="storytype-surface-table__scroll">
      <table class="storytype-surface-table__table">
        <thead>
          <tr>
            <th scope="col" class="storytype-surface-table__story-head">{{ l.storyColumn }}</th>
            <th v-for="surface in surfaces" :key="surface.id" scope="col">
              <button
                type="button"
                class="storytype-surface-table__surface"
                :aria-pressed="selected === surface.id"
                :title="l.surfaceColumn(surface.label)"
                :data-surface="surface.id"
                @click="emit('select', surface.id)"
              >
                {{ surface.label }}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.story.id">
            <th scope="row" class="storytype-surface-table__story">
              <a :href="`#${row.story.id}`" @click.prevent="emit('go', row.story.id)"
                >{{ shortIdOf(row.story) }}</a
              >
              {{ row.story.title }}
            </th>
            <td
              v-for="cell in row.cells"
              :key="cell.surface"
              class="storytype-surface-table__cell"
              :class="cell.kind ? `storytype-surface-table__cell--${cell.kind}` : undefined"
              :title="cell.reason"
              :data-surface="cell.surface"
            >
              {{ cell.text }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import {
  shortIdOf,
  stageIndexOf,
  surfaceKeyOf,
  surfacesOf,
  useCaseLabels,
} from '../../../utils/use-case-view/use-case-view';
import type { SurfaceTableEmits, SurfaceTableProps } from './SurfaceTable.types';

const props = withDefaults(defineProps<SurfaceTableProps>(), {
  selected: null,
  labels: undefined,
});

const emit = defineEmits<SurfaceTableEmits>();
const id = useId();
const l = computed(() => useCaseLabels(props.labels));

const inLine = computed(() =>
  props.stories.filter(story => !story.offLine && story.surfaces.length > 0)
);
const surfaces = computed(() => surfacesOf(inLine.value));

const rows = computed(() =>
  inLine.value.map(story => ({
    story,
    cells: surfaces.value.map(surface => {
      const here = story.surfaces.find(item => surfaceKeyOf(item) === surface.id);
      if (!here) return { surface: surface.id, text: '—', kind: undefined, reason: undefined };
      const index = stageIndexOf(here, { stages: props.stages });
      const last = index === props.stages.length - 1;
      return {
        surface: surface.id,
        text: index < 0 ? l.value.notStarted : (props.stages[index]?.label ?? ''),
        kind: index < 0 ? 'none' : last ? 'end' : 'on-the-way',
        reason: here.reason,
      };
    }),
  }))
);
</script>

<style scoped>
.storytype-surface-table {
  box-sizing: border-box;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
  padding: 16px;
  margin-top: 16px;
  font-family: var(--storytype-uc-font);
  font-size: 14px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-surface-table__title {
  font-size: 21px;
  margin: 0 0 4px;
}

.storytype-surface-table__lead {
  margin: 0 0 10px;
  color: var(--storytype-uc-muted);
}

.storytype-surface-table__scroll {
  overflow-x: auto;
}

.storytype-surface-table__table {
  border-collapse: collapse;
  width: 100%;
}

.storytype-surface-table__table th,
.storytype-surface-table__table td {
  border-bottom: 1px solid var(--storytype-uc-line);
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
}

.storytype-surface-table__story {
  font-weight: normal;
  min-width: 220px;
}

.storytype-surface-table__story a {
  font-weight: 600;
  margin-right: 6px;
}

.storytype-surface-table__surface {
  font: inherit;
  font-weight: 600;
  padding: 2px 10px;
  border: 1px solid var(--storytype-uc-line);
  border-radius: 999px;
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-text);
  cursor: pointer;
  white-space: nowrap;
}

.storytype-surface-table__surface[aria-pressed='true'] {
  background: var(--storytype-uc-primary);
  border-color: var(--storytype-uc-primary);
  color: var(--storytype-uc-surface);
}

.storytype-surface-table__surface:focus-visible {
  outline: 2px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-surface-table__cell {
  color: var(--storytype-uc-muted);
  white-space: nowrap;
}

.storytype-surface-table__cell--end {
  color: var(--storytype-uc-done);
  font-weight: 600;
}

.storytype-surface-table__cell--on-the-way {
  color: var(--storytype-uc-primary);
}

.storytype-surface-table__cell--none {
  font-style: italic;
}
</style>
