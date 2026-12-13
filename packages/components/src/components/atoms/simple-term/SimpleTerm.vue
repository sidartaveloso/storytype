<template>
  <span
    class="storytype-simple-term"
    :class="{ 'storytype-simple-term--simple': showSimple }"
    :data-version="showSimple ? 'simple' : 'original'"
    :title="other"
  >
    <template v-if="showSimple"><slot name="simple">{{ simple }}</slot></template>
    <template v-else><slot>{{ term }}</slot></template>
  </span>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { useSimpleReading } from '../../../composables/use-simple-reading/use-simple-reading';
import type { SimpleTermProps } from './SimpleTerm.types';

const props = withDefaults(defineProps<SimpleTermProps>(), {
  term: undefined,
  simple: undefined,
  simpleReading: undefined,
});
const slots = useSlots();
const provided = useSimpleReading();

const hasSimple = computed(() => props.simple !== undefined || slots.simple !== undefined);
const wantsSimple = computed(() => props.simpleReading ?? provided.value);
const showSimple = computed(() => wantsSimple.value && hasSimple.value);

/** The version not on screen, as plain text, for the tooltip. */
const other = computed(() => {
  const text = showSimple.value ? props.term : props.simple;
  return text && text !== (showSimple.value ? props.simple : props.term) ? text : undefined;
});
</script>

<style scoped lang="scss">
.storytype-simple-term {
  text-decoration: underline dashed;
  text-decoration-color: var(--storytype-simple-term-underline, rgba(37, 99, 235, 0.45));
  text-underline-offset: 0.25em;
  text-decoration-thickness: 1px;

  &--simple {
    color: var(--storytype-simple-term-simple-color, #1d4ed8);
    background: var(--storytype-simple-term-simple-background, rgba(37, 99, 235, 0.08));
    border-radius: 3px;
    padding: 0 0.1em;
  }
}
</style>
