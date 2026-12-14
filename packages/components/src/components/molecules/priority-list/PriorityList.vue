<template>
  <div class="storytype-priority-list">
    <slot name="before" />
    <ol class="storytype-priority-list__order">
      <!-- biome-ignore format: the whitespace between the inline pieces shows -->
      <li v-for="item in items" :key="item.priority.order"><template v-for="(link, index) in item.links" :key="link.anchor">{{ index > 0 ? ', ' : '' }}<a :href="`#${link.anchor}`" @click="emit('go', link.anchor)">{{ link.text }}</a></template>{{ `. ${item.priority.reason} ` }}<span class="storytype-priority-list__muted">{{ l.priorityStories(item.count, item.withoutTask) }}</span></li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import {
  lacksTask,
  useCaseAnchor,
  useCaseLabels,
} from '../../../utils/use-case-view/use-case-view';
import type { PriorityListEmits, PriorityListProps, PriorityListSlots } from './PriorityList.types';

const props = withDefaults(defineProps<PriorityListProps>(), { labels: undefined });

const emit = defineEmits<PriorityListEmits>();
defineSlots<PriorityListSlots>();
const l = computed(() => useCaseLabels(props.labels));

const items = computed(() =>
  props.priorities.map(priority => {
    const scenario = props.scenarios.find(candidate => candidate.id === priority.scenario);
    const links = priority.useCases.map(id => {
      const useCase = props.useCases.find(
        candidate => candidate.id === id && candidate.scenario === priority.scenario
      );
      return {
        anchor: useCaseAnchor({ scenario: priority.scenario, id }),
        text: `${scenario?.title ?? priority.scenario}: ${useCase?.title ?? id}`,
      };
    });
    const stories = props.stories.filter(story => story.priority === priority.order);
    const withoutTask = stories.filter(story => lacksTask(story, props.stationCount)).length;
    return { priority, links, count: stories.length, withoutTask };
  })
);
</script>

<style scoped>
.storytype-priority-list {
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-priority-list__order {
  margin: 10px 0 0;
  padding-left: 22px;
}

.storytype-priority-list__order li {
  margin-bottom: 6px;
}

.storytype-priority-list__order a {
  color: var(--storytype-uc-primary);
  font-weight: 600;
}

.storytype-priority-list__order a:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-priority-list__muted {
  color: var(--storytype-uc-muted);
}
</style>
