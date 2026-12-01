<template>
  <component
    :is="icon"
    class="storytype-icon"
    :size="size"
    :stroke-width="strokeWidth"
    v-bind="accessibility"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { IconProps } from './Icon.types';

const props = withDefaults(defineProps<IconProps>(), {
  size: 18,
  strokeWidth: 1.75,
  ariaLabel: undefined,
});

const accessibility = computed((): Readonly<Record<string, string>> => {
  const { ariaLabel } = props;
  if (ariaLabel === undefined) return { 'aria-hidden': 'true' };
  return { role: 'img', 'aria-label': ariaLabel };
});
</script>

<style scoped lang="scss">
.storytype-icon {
  flex-shrink: 0;
}
</style>
