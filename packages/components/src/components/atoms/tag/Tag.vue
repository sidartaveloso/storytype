<template>
  <component :is="as" class="storytype-tag" :class="`storytype-tag--${variant}`" :title="hint">
    <slot>{{ label }}</slot>
  </component>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import type { TagProps } from './Tag.types';

withDefaults(defineProps<TagProps>(), {
  label: undefined,
  variant: 'outline',
  hint: undefined,
  as: 'span',
});
</script>

<style scoped>
.storytype-tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
  border-radius: 999px;
  padding: 0 8px;
  white-space: nowrap;
}

.storytype-tag--outline {
  border: 1px solid var(--storytype-uc-primary);
  color: var(--storytype-uc-primary);
}

.storytype-tag--dashed {
  border: 1px dashed var(--storytype-uc-ongoing);
  color: var(--storytype-uc-ongoing);
}

.storytype-tag--soft {
  color: var(--storytype-uc-primary);
  background: var(--storytype-uc-primary-soft);
  padding: 1px 10px;
}

.storytype-tag--muted {
  color: var(--storytype-uc-muted);
  background: var(--storytype-uc-soft);
  padding: 1px 10px;
}

.storytype-tag--plain {
  font-weight: 400;
  font-size: inherit;
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-primary-soft);
  white-space: normal;
}
</style>
