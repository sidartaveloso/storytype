<template>
  <figure class="mini-frame">
    <div
      class="mini-frame__window"
      :style="{ width: `${Math.round(width * scale)}px`, height: `${Math.round(height * scale)}px` }"
    >
      <div
        ref="stage"
        class="mini-frame__stage"
        :style="{ width: `${width}px`, transform: `scale(${scale})` }"
        inert
        aria-hidden="true"
      >
        <iframe
          v-if="mode === 'frame'"
          class="mini-frame__iframe"
          :src="frameSrc"
          :title="`${name} at ${width} px`"
          :style="{ height: `${FRAME_HEIGHT}px` }"
          loading="lazy"
          tabindex="-1"
        />
        <component :is="component" v-else-if="component" />
      </div>
      <div v-if="clipped" class="mini-frame__fade" />
    </div>
    <figcaption class="mini-frame__caption" :title="`${label}, ${width} px wide`">
      {{ width }}
      px
    </figcaption>
  </figure>
</template>

<script setup lang="ts">
import { type Component, onBeforeUnmount, onMounted, ref, watch } from 'vue';

/** An iframe has no content height to measure: it gets this one. */
const FRAME_HEIGHT = 560;

const props = withDefaults(
  defineProps<{
    /** The component's name, for the iframe title. */
    name: string;
    /** The width the component is laid out at, in px. */
    width: number;
    /** The name of that width: Mobile, Tablet, Desktop. */
    label: string;
    /** How much it is shrunk. */
    scale: number;
    /** The tallest the window gets, in px on screen; below that, it fades out. */
    maxHeight?: number;
    mode?: 'live' | 'frame';
    component?: Component;
    frameSrc?: string;
  }>(),
  { maxHeight: 190, mode: 'live', component: undefined, frameSrc: undefined }
);

const stage = ref<HTMLElement>();
const height = ref(props.mode === 'frame' ? FRAME_HEIGHT : 0);
const clipped = ref(false);
let observer: ResizeObserver | undefined;

function measure(): void {
  if (props.mode === 'frame' || stage.value === undefined) return;
  const natural = stage.value.offsetHeight;
  const limit = props.maxHeight / props.scale;
  clipped.value = natural > limit;
  height.value = Math.min(natural, limit);
}

function measureFrame(): void {
  const limit = props.maxHeight / props.scale;
  clipped.value = FRAME_HEIGHT > limit;
  height.value = Math.min(FRAME_HEIGHT, limit);
}

watch(
  () => props.scale,
  () => (props.mode === 'frame' ? measureFrame() : measure())
);

onMounted(() => {
  measure();
  if (props.mode === 'frame') {
    measureFrame();
    return;
  }
  if (typeof ResizeObserver !== 'undefined' && stage.value !== undefined) {
    // Applied on the next frame: a change of size inside the callback would loop.
    observer = new ResizeObserver(() => requestAnimationFrame(measure));
    observer.observe(stage.value);
  }
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped lang="scss">
.mini-frame {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__window {
    position: relative;
    overflow: hidden;
    border: 1px solid #e3e6ef;
    border-radius: 10px;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  }

  &__stage {
    position: absolute;
    top: 0;
    left: 0;
    padding: 12px;
    box-sizing: border-box;
    transform-origin: 0 0;
    pointer-events: none;
  }

  &__iframe {
    display: block;
    width: 100%;
    border: 0;
  }

  &__fade {
    position: absolute;
    inset: auto 0 0 0;
    height: 28px;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0), #ffffff);
  }

  &__caption {
    font: 500 11px/1 ui-monospace, SFMono-Regular, Menlo, monospace;
    color: #5b6478;
    text-align: center;
    letter-spacing: 0.02em;
  }
}
</style>
