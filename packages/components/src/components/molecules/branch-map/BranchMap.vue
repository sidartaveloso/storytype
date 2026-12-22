<template>
  <section class="storytype-branch-map" :aria-labelledby="`${id}-title`">
    <h3 :id="`${id}-title`" class="storytype-branch-map__title storytype-uc-heading">
      {{ l.branchesTitle(station) }}
    </h3>
    <p class="storytype-branch-map__hint">{{ l.branchesHint }}</p>
    <ol class="storytype-branch-map__lanes">
      <li v-for="branch in branches" :key="branch.surface.id" class="storytype-branch-map__lane">
        <button
          type="button"
          class="storytype-branch-map__surface"
          :aria-pressed="selected === branch.surface.id"
          :aria-label="l.branchOf(branch.surface.label, doneOf(branch), branch.total)"
          :data-surface="branch.surface.id"
          @click="emit('select', branch.surface.id)"
        >
          {{ branch.surface.label }}
        </button>
        <ol class="storytype-branch-map__stages">
          <li
            class="storytype-branch-map__stage storytype-branch-map__stage--none"
            :class="{ 'storytype-branch-map__stage--empty': branch.notStarted === 0 }"
          >
            {{ l.branchStage(l.notStarted, branch.notStarted) }}
          </li>
          <li
            v-for="(stage, index) in stages"
            :key="stage.id"
            class="storytype-branch-map__stage"
            :class="{
              'storytype-branch-map__stage--empty': (branch.stages[index] ?? 0) === 0,
              'storytype-branch-map__stage--end': index === stages.length - 1,
            }"
            :title="stage.description"
          >
            {{ l.branchStage(stage.label, branch.stages[index] ?? 0) }}
          </li>
        </ol>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { branchesOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { SurfaceBranch } from '../../../utils/use-case-view/use-case-view.types';
import type { BranchMapEmits, BranchMapProps } from './BranchMap.types';

const props = withDefaults(defineProps<BranchMapProps>(), {
  selected: null,
  labels: undefined,
});

const emit = defineEmits<BranchMapEmits>();
const id = useId();
const l = computed(() => useCaseLabels(props.labels));
const branches = computed(() => branchesOf(props.stories, { stages: props.stages }));
const doneOf = (branch: SurfaceBranch): number => branch.stages[branch.stages.length - 1] ?? 0;
</script>

<style scoped>
.storytype-branch-map {
  margin-top: 12px;
  font-family: var(--storytype-uc-font);
  font-size: 14px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-branch-map__title {
  font-size: 17px;
  margin: 0;
}

.storytype-branch-map__hint {
  margin: 0 0 8px;
  color: var(--storytype-uc-muted);
  font-size: 13px;
}

.storytype-branch-map__lanes {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
}

.storytype-branch-map__lane {
  display: grid;
  grid-template-columns: minmax(96px, 160px) 1fr;
  gap: 8px;
  align-items: center;
}

.storytype-branch-map__surface {
  font: inherit;
  text-align: left;
  padding: 4px 10px;
  border: 1px solid var(--storytype-uc-line);
  border-radius: 999px;
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-text);
  cursor: pointer;
}

.storytype-branch-map__surface[aria-pressed='true'] {
  background: var(--storytype-uc-primary);
  border-color: var(--storytype-uc-primary);
  color: var(--storytype-uc-surface);
}

.storytype-branch-map__surface:focus-visible {
  outline: 2px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-branch-map__stages {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.storytype-branch-map__stage {
  padding: 2px 10px;
  border-radius: 6px;
  background: var(--storytype-uc-primary);
  color: var(--storytype-uc-surface);
  font-size: 13px;
}

.storytype-branch-map__stage--end {
  background: var(--storytype-uc-done);
}

.storytype-branch-map__stage--none {
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-text);
  border: 1px dashed var(--storytype-uc-muted);
}

.storytype-branch-map__stage--empty {
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-muted);
  border: 1px solid var(--storytype-uc-line);
}
</style>
