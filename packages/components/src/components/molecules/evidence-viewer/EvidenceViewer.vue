<template>
  <Teleport :to="teleportTo ?? 'body'" :disabled="teleportTo === null">
    <!-- biome-ignore lint/a11y/useKeyWithClickEvents: the backdrop is for the pointer; Esc closes from the keyboard. -->
    <div
      v-if="open && current"
      class="storytype-evidence-viewer"
      role="dialog"
      aria-modal="true"
      :aria-label="heading"
      @click.self="close"
    >
      <!--
        The captures of the story are ONE collection of the image viewer: it
        walks them (strip, arrows, keys), names them and zooms. Nothing of that
        is drawn again here. No variants by default: a capture is read whole.
      -->
      <ImageVariantsViewer
        v-model:index="index"
        class="storytype-evidence-viewer__viewer"
        :images="images"
        :title="current.caption"
        :tags="tags"
        :labels="imageViewerLabels"
        :layout="layout"
        :variants="variants"
        height="100%"
      />
      <button
        ref="closeButton"
        type="button"
        class="storytype-evidence-viewer__close"
        :aria-label="text.close"
        :title="text.close"
        @click="close"
      >
        ×
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { ViewerImage } from '../../organisms/image-variants-viewer/ImageVariantsViewer.types';
import ImageVariantsViewer from '../../organisms/image-variants-viewer/ImageVariantsViewer.vue';
import type { EvidenceViewerProps } from './EvidenceViewer.types';

const props = withDefaults(defineProps<Omit<EvidenceViewerProps, 'open' | 'index'>>(), {
  labels: undefined,
  imageViewerLabels: undefined,
  layout: 'focus-side',
  variants: false,
  teleportTo: 'body',
});

const open = defineModel<boolean>('open', { default: false });
const index = defineModel<number>('index', { default: 0 });

const closeButton = ref<HTMLButtonElement | null>(null);
const text = computed(() => useCaseLabels(props.labels));
const current = computed(() => props.evidences[index.value]);
const heading = computed(() =>
  current.value ? `${current.value.station}. ${current.value.label} · ${props.storyId}` : ''
);

/** One image per station: its name on the chip and under the thumbnail, and what matters in it. */
const images = computed((): ViewerImage[] =>
  props.evidences.map(evidence => ({
    id: `${props.storyId}-${evidence.station}`,
    src: evidence.src,
    label: `${evidence.station}. ${evidence.label}`,
    caption: `${evidence.station}. ${evidence.label}`,
    ...(evidence.focalPoint ? { focalPoint: { ...evidence.focalPoint } } : {}),
  }))
);

/** The story and where the capture in view came from, as the chips of the header. */
const tags = computed(() =>
  current.value
    ? [
        props.storyId,
        text.value.evidenceSource(current.value.source, props.generatedAt, props.commit),
      ]
    : []
);

const close = () => {
  open.value = false;
};

const onKey = (event: KeyboardEvent) => {
  // In full screen, Esc leaves the full screen; the next one closes.
  if (event.key === 'Escape' && !document.fullscreenElement) close();
};

/** Where the focus was before opening, to give it back on close. */
let before: Element | null = null;

watch(
  open,
  async (isOpen, wasOpen) => {
    if (isOpen && !wasOpen) {
      before = document.activeElement;
      document.addEventListener('keydown', onKey);
      await nextTick();
      closeButton.value?.focus();
    }
    if (!isOpen && wasOpen) {
      document.removeEventListener('keydown', onKey);
      if (before instanceof HTMLElement) before.focus();
      before = null;
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<style scoped>
.storytype-evidence-viewer {
  position: fixed;
  inset: 0;
  z-index: 60;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  background: #0d1117;
  /* Room at the right for the close button. */
  padding: 16px 64px;
  font-family: var(--storytype-uc-font);
  line-height: 1.5;
}

/* The image viewer is the whole screen of the evidence. */
.storytype-evidence-viewer__viewer {
  width: min(1440px, 100%);
  border-radius: 8px;
}

.storytype-evidence-viewer__close {
  position: fixed;
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid #fff6;
  background: #ffffff26;
  color: #fff;
  font: 600 20px / 1 system-ui;
  cursor: pointer;
}

.storytype-evidence-viewer__close:hover {
  background: #ffffff4d;
}
</style>
