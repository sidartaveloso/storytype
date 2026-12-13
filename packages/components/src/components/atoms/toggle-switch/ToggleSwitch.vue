<template>
  <button
    type="button"
    role="switch"
    class="storytype-toggle-switch"
    :class="[`storytype-toggle-switch--${size}`, { 'storytype-toggle-switch--on': modelValue }]"
    :aria-checked="modelValue ? 'true' : 'false'"
    :aria-label="hideLabel ? label : undefined"
    :disabled="disabled"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="storytype-toggle-switch__track" aria-hidden="true">
      <span class="storytype-toggle-switch__thumb" />
    </span>
    <span v-if="!hideLabel" class="storytype-toggle-switch__label">{{ label }}</span>
  </button>
</template>

<script setup lang="ts">
import type { ToggleSwitchEmits, ToggleSwitchProps } from './ToggleSwitch.types';

withDefaults(defineProps<ToggleSwitchProps>(), {
  modelValue: false,
  hideLabel: false,
  disabled: false,
  size: 'md',
});
const emit = defineEmits<ToggleSwitchEmits>();
</script>

<style scoped lang="scss">
.storytype-toggle-switch {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 4px 2px;
  border: 0;
  background: none;
  font: inherit;
  font-weight: 600;
  color: var(--storytype-toggle-switch-label-color, #1f2937);
  cursor: pointer;

  &:disabled {
    cursor: default;
    opacity: 0.5;
  }

  &:focus-visible {
    outline: 2px solid var(--storytype-toggle-switch-focus, #2563eb);
    outline-offset: 3px;
    border-radius: 6px;
  }

  &__track {
    position: relative;
    flex: none;
    width: 42px;
    height: 24px;
    border-radius: 999px;
    background: var(--storytype-toggle-switch-off, #c5cad6);
    transition: background-color 0.18s ease;
  }

  &__thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--storytype-toggle-switch-thumb, #ffffff);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.25);
    transition: transform 0.18s ease;
  }

  &--on &__track {
    background: var(--storytype-toggle-switch-on, #2563eb);
  }

  &--on &__thumb {
    transform: translateX(18px);
  }

  &--sm {
    gap: 8px;
    font-size: 0.875rem;
  }

  &--sm &__track {
    width: 34px;
    height: 20px;
  }

  &--sm &__thumb {
    width: 14px;
    height: 14px;
  }

  &--sm.storytype-toggle-switch--on &__thumb {
    transform: translateX(14px);
  }

  @media (prefers-reduced-motion: reduce) {
    &__track,
    &__thumb {
      transition: none;
    }
  }
}
</style>
