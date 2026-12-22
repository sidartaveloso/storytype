<template>
  <!-- biome-ignore format: the whitespace between the inline stretches shows -->
  <span class="storytype-marked-text"><template v-for="(segment, index) in segments" :key="index"><span v-if="segment.mark && !plain" class="storytype-marked-text__mark" :class="`storytype-marked-text__mark--${segment.mark}`" :title="texts.marks[segment.mark]" :data-mark="segment.mark" :data-ref="segment.ref">{{ segment.text }}</span><template v-else>{{ segment.text }}</template></template></span>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { useCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader';
import type { MarkedTextProps } from './MarkedText.types';

const props = withDefaults(defineProps<MarkedTextProps>(), {
  plain: false,
  labels: undefined,
});

const texts = computed(() => useCaseReaderLabels(props.labels));
</script>

<style scoped>
.storytype-marked-text__mark {
  padding: 1px 5px;
  font-weight: 600;
  border-radius: 5px;
}

.storytype-marked-text__mark--actor {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-done-soft);
  border-bottom: 2px solid var(--storytype-uc-done);
}

.storytype-marked-text__mark--surface {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-primary-soft);
  border-bottom: 2px dashed var(--storytype-uc-primary);
}

.storytype-marked-text__mark--system {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-ongoing-soft);
  border-bottom: 2px double var(--storytype-uc-ongoing);
}

.storytype-marked-text__mark--technology {
  font-family: var(--storytype-uc-mono);
  font-size: 0.92em;
  background: var(--storytype-uc-soft);
  border-bottom: 2px dotted var(--storytype-uc-muted);
}

.storytype-marked-text__mark--term {
  padding-inline: 0;
  border-bottom: 2px dotted var(--storytype-uc-muted);
  border-radius: 0;
}
</style>
