<template>
  <div
    :id="id"
    ref="card"
    class="storytype-story-card"
    role="tooltip"
    :hidden="anchor === null"
    :style="{
      left: `${position.left}px`,
      top: `${position.top}px`,
      width: `min(${width}px, calc(100vw - ${2 * margin}px))`,
    }"
    @mouseenter="emit('enter')"
    @mouseleave="emit('leave')"
  >
    <p class="storytype-story-card__top">{{ `${story.id} · ${useCaseTitle}` }}</p>
    <p class="storytype-story-card__title">{{ story.title }}</p>
    <p class="storytype-story-card__where">
      {{ text.station(story.station + 1, stations[story.station]?.label ?? '') + (story.ahead ? text.withPartAhead : '') }}
    </p>
    <p class="storytype-story-card__muted">{{ story.reason }}</p>
    <p class="storytype-story-card__next">{{ story.nextStep }}</p>
    <p class="storytype-story-card__muted">
      {{ pendingTasks.length > 0 ? text.pendingTasks(pendingTasks.map(task => task.id).join(', ')) : text.noPendingTask }}
    </p>
    <a class="storytype-story-card__go" :href="`#${story.id}`" @click="emit('go', story)"
      >{{ text.goToStory }}</a
    >
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, nextTick, ref, watch } from 'vue';
import { pendingTasksOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { StoryCardEmits, StoryCardProps } from './StoryCard.types';

const props = withDefaults(defineProps<StoryCardProps>(), {
  labels: undefined,
  id: 'storytype-story-card',
  width: 340,
  gap: 8,
  margin: 8,
});

const emit = defineEmits<StoryCardEmits>();

const card = ref<HTMLElement | null>(null);
const position = ref({ left: 0, top: 0 });
const text = computed(() => useCaseLabels(props.labels));
const pendingTasks = computed(() => pendingTasksOf(props.story));

/** Below the anchor if it fits, above otherwise; centred on it, inside the viewport. */
const place = async (): Promise<void> => {
  const anchor = props.anchor;
  if (anchor === null) return;
  await nextTick();
  const element = card.value;
  if (!element) return;
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  const { gap, margin } = props;
  const left = Math.max(
    margin,
    Math.min(window.innerWidth - width - margin, anchor.left + anchor.width / 2 - width / 2)
  );
  const below = anchor.bottom + gap + height < window.innerHeight;
  position.value = {
    left,
    top: below ? anchor.bottom + gap : Math.max(margin, anchor.top - height - gap),
  };
};

watch(
  () => [props.anchor, props.story, props.labels] as const,
  () => {
    void place();
  },
  { immediate: true }
);
</script>

<style scoped>
.storytype-story-card {
  position: fixed;
  z-index: 5;
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-text);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 12px;
  padding: 12px 14px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.22);
  font-size: 13px;
  line-height: 1.5;
}

.storytype-story-card p {
  margin: 0 0 4px;
}

.storytype-story-card__top {
  font-family: var(--storytype-uc-mono);
  color: var(--storytype-uc-muted);
  font-size: 12px;
}

.storytype-story-card__title {
  font-weight: 700;
  font-size: 15px;
  line-height: 1.3;
}

.storytype-story-card__where {
  font-weight: 700;
  color: var(--storytype-uc-primary);
}

.storytype-story-card__muted {
  color: var(--storytype-uc-muted);
}

.storytype-story-card__next {
  font-weight: 600;
}

.storytype-story-card__go {
  display: inline-block;
  margin-top: 4px;
  font-weight: 700;
  color: var(--storytype-uc-primary);
}

.storytype-story-card__go:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}
</style>
