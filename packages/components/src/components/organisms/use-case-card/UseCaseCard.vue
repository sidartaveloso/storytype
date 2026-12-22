<template>
  <article :id="useCaseAnchor(useCase)" ref="root" class="storytype-use-case-card">
    <header>
      <h3 class="storytype-use-case-card__title storytype-uc-heading">{{ useCase.title }}</h3>
      <Tag
        v-if="priority"
        as="p"
        class="storytype-use-case-card__priority"
        variant="soft"
        :label="text.priority(priority.order)"
        :hint="priority.reason"
      />
      <Tag
        v-else
        as="p"
        class="storytype-use-case-card__priority"
        variant="muted"
        :label="text.noPriority"
        :hint="noPriority"
      />
    </header>
    <div class="storytype-use-case-card__body">
      <StationRail
        ref="rail"
        :stations="stations"
        :stories="stories"
        :use-case-title="useCase.title"
        :marked-badge="markedBadge"
        :lit-stories="litStories"
        :labels="labels"
        @chip-enter="(story, element) => emit('chipEnter', story, element)"
        @chip-leave="story => emit('chipLeave', story)"
        @chip-focus="(story, element) => emit('chipFocus', story, element)"
        @chip-blur="story => emit('chipBlur', story)"
        @chip-click="(story, event) => emit('chipClick', story, event)"
      />
      <details class="storytype-use-case-card__details" :open="open" @toggle="onToggle">
        <summary class="storytype-use-case-card__summary">
          {{ text.stories(stories.length) }}
        </summary>
        <ol class="storytype-use-case-card__stories">
          <StoryRow
            v-for="story in stories"
            :key="story.id"
            :story="story"
            :stations="stations"
            :badges="badges"
            :labels="labels"
            :has-evidence="evidenceStories.includes(story.id)"
            :lit="litStories.includes(story.id)"
            :arrived="arrivedStory === story.id"
            :hidden="!storyFits(story, filter, branching)"
            @evidence="item => emit('evidence', item)"
            @enter="(item, element) => emit('storyEnter', item, element)"
            @leave="item => emit('storyLeave', item)"
          />
        </ol>
      </details>
    </div>
  </article>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, ref } from 'vue';
import {
  storyFits,
  useCaseAnchor,
  useCaseLabels,
} from '../../../utils/use-case-view/use-case-view';
import Tag from '../../atoms/tag/Tag.vue';
import StationRail from '../../molecules/station-rail/StationRail.vue';
import StoryRow from '../../molecules/story-row/StoryRow.vue';
import type { UseCaseCardEmits, UseCaseCardExposed, UseCaseCardProps } from './UseCaseCard.types';

const props = withDefaults(defineProps<UseCaseCardProps>(), {
  markedBadge: undefined,
  litStories: () => [],
  evidenceStories: () => [],
  filter: null,
  branching: undefined,
  arrivedStory: undefined,
  labels: undefined,
});

const emit = defineEmits<UseCaseCardEmits>();
const open = defineModel<boolean>('open', { default: false });

const root = ref<HTMLElement | null>(null);
const rail = ref<InstanceType<typeof StationRail> | null>(null);
const text = computed(() => useCaseLabels(props.labels));

const onToggle = (event: Event): void => {
  const isOpen = (event.target as HTMLDetailsElement).open;
  if (isOpen !== open.value) open.value = isOpen;
};

defineExpose<UseCaseCardExposed>({
  markerCenters: () => rail.value?.markerCenters() ?? [],
  element: () => root.value,
});
</script>

<style scoped>
.storytype-use-case-card {
  display: grid;
  grid-template-columns: 220px 1fr;
  column-gap: 14px;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
  padding: 12px 14px;
  margin-top: 8px;
  scroll-margin-top: 40px;
}

.storytype-use-case-card__title {
  font-size: 16px;
  margin: 0;
}

.storytype-use-case-card__priority {
  margin: 4px 0;
}

.storytype-use-case-card__details {
  margin-top: 2px;
}

.storytype-use-case-card__summary {
  display: list-item;
  cursor: pointer;
  color: var(--storytype-uc-primary);
  font-weight: 600;
  font-size: 13px;
  margin-top: 8px;
}

.storytype-use-case-card__summary:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-use-case-card__stories {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  border-top: 1px solid var(--storytype-uc-line);
}

@media (max-width: 860px) {
  .storytype-use-case-card {
    grid-template-columns: 1fr;
  }
}

@container storytype-scenario (max-width: 760px) {
  .storytype-use-case-card {
    grid-template-columns: 1fr;
  }
}
</style>
