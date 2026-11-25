<template>
  <button
    class="storytype-button"
    :class="[
      `storytype-button--${variant}`,
      `storytype-button--${size}`,
      { 'storytype-button--pressed': pressed, 'storytype-button--icon-only': iconOnly },
    ]"
    type="button"
    :disabled="disabled"
    :aria-label="ariaLabel"
    :aria-pressed="pressed === undefined ? undefined : String(pressed)"
    @click="emit('click', $event)"
  >
    <Icon v-if="icon" :icon="icon" :size="size === 'sm' ? 16 : 18" />
    <span v-if="!iconOnly" class="storytype-button__text"><slot /></span>
  </button>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue';
import Icon from '../icon/Icon.vue';
import type { ButtonEmits, ButtonProps } from './Button.types';

withDefaults(defineProps<ButtonProps>(), {
  variant: 'outline',
  size: 'md',
  icon: undefined,
  pressed: undefined,
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<ButtonEmits>();
const slots = useSlots();
const iconOnly = computed(() => slots.default === undefined);
</script>

<style scoped lang="scss">
/* Overridable from any ancestor or from the button itself: declared on the
   root, these would win over the values set from outside. */
$height: var(--storytype-button-height, 40px);
$height-sm: var(--storytype-button-sm-height, 32px);
$radius: var(--storytype-button-radius, 6px);
$border-color: var(--storytype-button-border-color, #e7eaf1);
$bg: var(--storytype-button-bg, #ffffff);
$hover-bg: var(--storytype-button-hover-bg, #f5f7fb);
$color: var(--storytype-button-color, #0b1333);
$font-family: var(--storytype-button-font-family, system-ui, -apple-system, 'Segoe UI', sans-serif);
$font-size: var(--storytype-button-font-size, 13px);
$font-size-sm: var(--storytype-button-sm-font-size, 13px);
$font-weight: var(--storytype-button-font-weight, 500);
$letter-spacing: var(--storytype-button-letter-spacing, -0.02em);
$transition: var(--storytype-button-transition, 150ms ease);
$primary: var(--storytype-button-primary-bg, #2c3f91);
$primary-hover: var(
  --storytype-button-primary-hover-bg,
  color-mix(in srgb, #{$primary} 85%, #000000)
);
$primary-color: var(--storytype-button-primary-color, #ffffff);
$pressed-bg: var(--storytype-button-pressed-bg, color-mix(in srgb, #{$primary} 9%, #ffffff));
$pressed-border-color: var(
  --storytype-button-pressed-border-color,
  color-mix(in srgb, #{$primary} 30%, #ffffff)
);
$pressed-color: var(--storytype-button-pressed-color, #{$primary});
$focus: var(--storytype-button-focus-color, #{$primary});

.storytype-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: $height;
  padding: 0 15px;
  border: 1px solid $border-color;
  border-radius: $radius;
  background: $bg;
  color: $color;
  font-family: $font-family;
  font-size: $font-size;
  font-weight: $font-weight;
  letter-spacing: $letter-spacing;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background $transition,
    border-color $transition,
    color $transition;

  &:hover:not(:disabled) {
    background: $hover-bg;
  }

  &:focus-visible {
    outline: 2px solid $focus;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--sm {
    height: $height-sm;
    padding: 0 12px;
    gap: 6px;
    font-size: $font-size-sm;
  }

  &--icon-only {
    width: $height;
    padding: 0;
  }

  &--sm.storytype-button--icon-only {
    width: $height-sm;
  }

  &--pressed,
  &--pressed:hover:not(:disabled) {
    background: $pressed-bg;
    border-color: $pressed-border-color;
    color: $pressed-color;
  }

  &--primary,
  &--primary:hover:not(:disabled) {
    border-color: $primary;
    background: $primary;
    color: $primary-color;
  }

  &--primary:hover:not(:disabled) {
    background: $primary-hover;
  }

  &--ghost {
    border-color: transparent;
    background: transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .storytype-button {
    transition-duration: 0ms;
  }
}
</style>
