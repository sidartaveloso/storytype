<template>
  <li
    :id="story.id"
    class="storytype-story-row"
    :class="{
      'storytype-story-row--lit': lit,
      'storytype-story-row--arrived': arrived,
      'storytype-story-row--hidden': hidden,
    }"
    :style="{ '--storytype-story-row-arrival': `${arrivalDuration}ms` }"
    @mouseenter="emit('enter', story, $event.currentTarget as HTMLElement)"
    @mouseleave="emit('leave', story)"
  >
    <div class="storytype-story-row__line">
      <span class="storytype-story-row__id">{{ story.id }}</span>
      <strong>{{ story.title }}</strong>
      <Tag variant="outline" :label="where" />
      <Tag
        v-for="badge in storyBadges"
        :key="badge.id"
        variant="dashed"
        :label="badge.label"
        :hint="badge.description"
      />
      <button
        v-if="hasEvidence"
        type="button"
        class="storytype-story-row__evidence"
        :aria-label="text.evidenceOf(story.id)"
        @click="emit('evidence', story)"
      >
        {{ text.evidence }}
      </button>
    </div>
    <span class="storytype-story-row__muted">{{ `${story.actor}. ${story.reason}` }}</span>
    <span class="storytype-story-row__muted">{{ surfaces }}</span>
    <span class="storytype-story-row__next">{{ story.nextStep }}</span>
    <span v-if="pendingTasks.length > 0" class="storytype-story-row__muted"
      >{{ text.pendingTasks(pendingTasks.map(task => `${task.id} (${task.status})`).join(', ')) }}</span
    >
    <span
      v-else-if="beforeTheLast"
      :class="story.priority !== null ? 'storytype-story-row__alert' : 'storytype-story-row__muted'"
      >{{ text.noPendingTask }}</span
    >
    <slot v-if="story.characters" name="characters" :characters="story.characters" :story="story">
      <span v-if="story.characters.length > 0" class="storytype-story-row__characters"
        >{{ text.characters }}
        <Tag
          v-for="character in story.characters"
          :key="character.id"
          class="storytype-story-row__character"
          variant="plain"
          :hint="character.note"
          >{{ character.name }} <small>{{ character.origin }}</small></Tag
        ></span
      >
      <span v-else class="storytype-story-row__characters storytype-story-row__alert"
        >{{ text.noCharacter }}</span
      >
    </slot>
  </li>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { pendingTasksOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import Tag from '../../atoms/tag/Tag.vue';
import type { StoryRowEmits, StoryRowProps, StoryRowSlots } from './StoryRow.types';

const props = withDefaults(defineProps<StoryRowProps>(), {
  labels: undefined,
  hasEvidence: false,
  lit: false,
  arrived: false,
  hidden: false,
  arrivalDuration: 1600,
});

const emit = defineEmits<StoryRowEmits>();
defineSlots<StoryRowSlots>();

const text = computed(() => useCaseLabels(props.labels));

const where = computed(() =>
  props.story.offLine
    ? text.value.offLine
    : `${props.story.station + 1}. ${props.stations[props.story.station]?.label ?? ''}${props.story.ahead ? ' ›' : ''}`
);

const storyBadges = computed(() =>
  props.story.badges.map(
    id => props.badges.find(badge => badge.id === id) ?? { id, label: id, description: undefined }
  )
);

const surfaces = computed(() =>
  props.story.surfaces.length === 0
    ? text.value.noSurface
    : text.value.reachesBy(
        props.story.surfaces
          .map(surface => `${surface.label} (${text.value.surfaceStatus[surface.status]})`)
          .join(', ')
      )
);

const pendingTasks = computed(() => pendingTasksOf(props.story));
const beforeTheLast = computed(() => props.story.station < props.stations.length - 1);
</script>

<style scoped>
.storytype-story-row {
  padding: 7px 8px;
  border-bottom: 1px solid var(--storytype-uc-line);
  scroll-margin-top: 44px;
}

.storytype-story-row:last-child {
  border-bottom: 0;
}

.storytype-story-row:target {
  background: var(--storytype-uc-primary-soft);
  border-radius: 8px;
}

.storytype-story-row > span {
  display: block;
  font-size: 13px;
}

.storytype-story-row--lit {
  box-shadow: -4px 0 0 var(--storytype-uc-alert);
}

.storytype-story-row--arrived {
  animation: storytype-story-row-arrived var(--storytype-story-row-arrival) ease-out;
}

.storytype-story-row--hidden {
  display: none;
}

@keyframes storytype-story-row-arrived {
  from {
    background: var(--storytype-uc-primary-soft);
  }
  to {
    background: transparent;
  }
}

.storytype-story-row__line {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: baseline;
}

.storytype-story-row__id {
  font-family: var(--storytype-uc-mono);
  font-size: 13px;
  color: var(--storytype-uc-muted);
}

.storytype-story-row__muted {
  color: var(--storytype-uc-muted);
}

.storytype-story-row__next {
  font-weight: 600;
}

.storytype-story-row__alert {
  color: var(--storytype-uc-alert);
  font-weight: 600;
}

.storytype-story-row > .storytype-story-row__characters {
  margin-top: 2px;
}

.storytype-story-row__character {
  margin-right: 4px;
}

.storytype-story-row__character small {
  color: var(--storytype-uc-muted);
}

.storytype-story-row__evidence {
  margin-left: 8px;
  font-size: 12px;
  color: var(--storytype-uc-muted);
}

.storytype-story-row__evidence:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}
</style>
