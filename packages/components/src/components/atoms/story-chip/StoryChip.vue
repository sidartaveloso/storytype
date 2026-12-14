<template>
  <a
    class="storytype-story-chip"
    :class="{
      'storytype-story-chip--ahead': story.ahead,
      'storytype-story-chip--marked': marked,
      'storytype-story-chip--lit': lit,
      'storytype-story-chip--dimmed': dimmed,
    }"
    :href="href ?? `#${story.id}`"
    :title="story.title"
    >{{ shortIdOf(story) }}<span v-if="story.ahead" aria-hidden="true">›</span
    ><span v-if="marked" aria-hidden="true">~</span
    ><span class="storytype-uc-sr-only">{{ ` ${story.title}` }}</span></a
  >
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { shortIdOf } from '../../../utils/use-case-view/use-case-view';
import type { StoryChipProps } from './StoryChip.types';

withDefaults(defineProps<StoryChipProps>(), {
  marked: false,
  lit: false,
  dimmed: false,
  href: undefined,
});
</script>

<style scoped>
.storytype-story-chip {
  display: inline-block;
  text-decoration: none;
  font-size: 12px;
  font-weight: 700;
  font-family: var(--storytype-uc-mono);
  min-width: 30px;
  text-align: center;
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid var(--storytype-uc-primary);
  background: var(--storytype-uc-primary-soft);
  color: var(--storytype-uc-text);
  transition: opacity 120ms ease;
}

.storytype-story-chip--ahead {
  border-color: var(--storytype-uc-ongoing);
  background: var(--storytype-uc-ongoing-soft);
}

.storytype-story-chip--marked {
  border-style: dashed;
  border-color: var(--storytype-uc-ongoing);
}

.storytype-story-chip--dimmed {
  opacity: 0.25;
}

.storytype-story-chip--lit {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 1px;
}

.storytype-story-chip:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}
</style>
