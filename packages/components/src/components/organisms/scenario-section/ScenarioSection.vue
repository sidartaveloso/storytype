<template>
  <section
    :id="scenario.id"
    class="storytype-scenario-section"
    :class="{ 'storytype-scenario-section--empty': fitting === 0 }"
  >
    <header>
      <h2 class="storytype-scenario-section__title storytype-uc-heading">{{ scenario.title }}</h2>
      <p class="storytype-scenario-section__summary">{{ scenario.summary }}</p>
    </header>
    <ol
      class="storytype-scenario-section__stations"
      aria-hidden="true"
      :style="{ gridTemplateColumns: `repeat(${stations.length}, minmax(0, 1fr))`, top: `${stickyTop}px` }"
    >
      <li v-for="(station, index) in stations" :key="station.id">
        <span>{{ index + 1 }}</span> {{ station.label }}
      </li>
    </ol>
    <UseCaseCard
      v-for="entry in useCases"
      :key="entry.useCase.id"
      :ref="instance => keep(entry.useCase.id, instance)"
      :class="{ 'storytype-scenario-section__out': !useCaseFits(entry.stories, filter, branching) }"
      :use-case="entry.useCase"
      :stories="entry.stories"
      :stations="stations"
      :badges="badges"
      :priority="priorityOf(entry.useCase.id)"
      :no-priority="noPriority"
      :marked-badge="markedBadge"
      :lit-stories="litStories"
      :evidence-stories="evidenceStories"
      :filter="filter"
      :branching="branching"
      :arrived-story="arrivedStory"
      :labels="labels"
      :open="openUseCases ? openUseCases.includes(entry.useCase.id) : undefined"
      @update:open="value => emit('toggle', entry.useCase.id, value)"
      @chip-enter="(story, element) => emit('chipEnter', story, element, entry.useCase)"
      @chip-leave="story => emit('chipLeave', story, entry.useCase)"
      @chip-focus="(story, element) => emit('chipFocus', story, element, entry.useCase)"
      @chip-blur="story => emit('chipBlur', story, entry.useCase)"
      @chip-click="(story, event) => emit('chipClick', story, event, entry.useCase)"
      @evidence="story => emit('evidence', story, entry.useCase)"
      @story-enter="(story, element) => emit('storyEnter', story, element, entry.useCase)"
      @story-leave="story => emit('storyLeave', story, entry.useCase)"
    />
    <p v-if="fitting === 0" class="storytype-scenario-section__nothing">{{ text.emptyScenario }}</p>
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { useCaseFits, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { UseCaseCardExposed } from '../use-case-card/UseCaseCard.types';
import UseCaseCard from '../use-case-card/UseCaseCard.vue';
import type {
  ScenarioSectionEmits,
  ScenarioSectionExposed,
  ScenarioSectionProps,
} from './ScenarioSection.types';

const props = withDefaults(defineProps<ScenarioSectionProps>(), {
  filter: null,
  branching: undefined,
  markedBadge: undefined,
  litStories: () => [],
  evidenceStories: () => [],
  arrivedStory: undefined,
  openUseCases: undefined,
  stickyTop: 0,
  labels: undefined,
});

const emit = defineEmits<ScenarioSectionEmits>();

const text = computed(() => useCaseLabels(props.labels));
const fitting = computed(
  () =>
    props.useCases.filter(entry => useCaseFits(entry.stories, props.filter, props.branching)).length
);

const priorityOf = (useCaseId: string) =>
  props.priorities.find(
    item => item.scenario === props.scenario.id && item.useCases.includes(useCaseId)
  ) ?? null;

const cards = new Map<string, UseCaseCardExposed>();
const keep = (useCaseId: string, instance: unknown): void => {
  if (instance) cards.set(useCaseId, instance as UseCaseCardExposed);
  else cards.delete(useCaseId);
};

defineExpose<ScenarioSectionExposed>({ card: useCaseId => cards.get(useCaseId) ?? null });
</script>

<style scoped>
.storytype-scenario-section {
  container: storytype-scenario / inline-size;
  margin-top: 36px;
}

.storytype-scenario-section__title {
  font-size: 21px;
  margin: 0 0 4px;
}

.storytype-scenario-section__summary {
  margin: 0;
  color: var(--storytype-uc-muted);
}

.storytype-scenario-section__stations {
  list-style: none;
  padding: 6px 0;
  display: grid;
  margin: 14px 14px 0 248px;
  font-size: 12px;
  color: var(--storytype-uc-muted);
  position: sticky;
  background: var(--storytype-uc-background);
  z-index: 1;
}

.storytype-scenario-section__stations span {
  font-weight: 700;
  color: var(--storytype-uc-text);
}

.storytype-scenario-section--empty > .storytype-scenario-section__stations,
.storytype-scenario-section__out {
  display: none;
}

.storytype-scenario-section__nothing {
  margin: 10px 0 0;
  color: var(--storytype-uc-muted);
}

@media (max-width: 860px) {
  .storytype-scenario-section__stations {
    display: none;
  }
}

@container storytype-scenario (max-width: 760px) {
  .storytype-scenario-section__stations {
    display: none;
  }
}
</style>
