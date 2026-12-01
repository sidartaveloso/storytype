<template>
  <Button
    v-if="showLabel"
    class="storytype-sound-toggle"
    :class="{ 'storytype-sound-toggle--muted': muted }"
    :icon="muted ? VolumeX : Volume2"
    :size="size"
    :variant="variant"
    @click="toggle"
  >
    {{ label }}
  </Button>
  <Button
    v-else
    class="storytype-sound-toggle"
    :class="{ 'storytype-sound-toggle--muted': muted }"
    :icon="muted ? VolumeX : Volume2"
    :size="size"
    :variant="variant"
    :aria-label="label"
    @click="toggle"
  />
</template>

<script setup lang="ts">
import { Volume2, VolumeX } from '@lucide/vue';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import Button from '../button/Button.vue';
import type { SoundToggleEmits, SoundToggleLabels, SoundToggleProps } from './SoundToggle.types';

const DEFAULT_LABELS: SoundToggleLabels = { mute: 'Mute sounds', unmute: 'Unmute sounds' };

const props = withDefaults(defineProps<SoundToggleProps>(), {
  size: 'md',
  variant: 'ghost',
  showLabel: false,
  labels: () => ({}),
});
const emit = defineEmits<SoundToggleEmits>();

const muted = ref(props.sounds.preferences().muted);
let unsubscribe: (() => void) | undefined;

// Follows the layer: another toggle, a settings page or a level menu can change it too.
watch(
  () => props.sounds,
  sounds => {
    unsubscribe?.();
    muted.value = sounds.preferences().muted;
    unsubscribe = sounds.subscribe(preferences => {
      muted.value = preferences.muted;
    });
  },
  { immediate: true }
);
onBeforeUnmount(() => unsubscribe?.());

const text = computed((): SoundToggleLabels => ({ ...DEFAULT_LABELS, ...props.labels }));
const label = computed(() => (muted.value ? text.value.unmute : text.value.mute));

function toggle(): void {
  props.sounds.toggleMuted();
  emit('change', props.sounds.preferences().muted);
}
</script>

<style scoped lang="scss">
.storytype-sound-toggle {
  &--muted {
    color: var(--storytype-sound-toggle-muted-color, #4b5468);
  }
}
</style>
