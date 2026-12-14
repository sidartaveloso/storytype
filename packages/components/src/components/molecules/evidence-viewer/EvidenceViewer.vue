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
      <figure>
        <ImageVariantsViewer
          v-model:index="index"
          class="storytype-evidence-viewer__frame"
          :images="images"
          :labels="viewerLabels"
          :layout="layout"
          :variants="variants"
          height="100%"
        />
        <figcaption>
          <strong>{{ heading }}</strong><br />{{ current.caption }}<br />
          <span class="storytype-evidence-viewer__source"
            >{{ text.evidenceSource(current.source, generatedAt, commit) }}</span
          >
        </figcaption>
      </figure>
      <button
        type="button"
        class="storytype-evidence-viewer__arrow storytype-evidence-viewer__arrow--previous"
        :aria-label="text.previousStation"
        :title="text.previousStation"
        :disabled="index <= 0"
        @click="move(-1)"
      >
        ‹
      </button>
      <button
        type="button"
        class="storytype-evidence-viewer__arrow storytype-evidence-viewer__arrow--next"
        :aria-label="text.nextStation"
        :title="text.nextStation"
        :disabled="index >= evidences.length - 1"
        @click="move(1)"
      >
        ›
      </button>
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
import type {
  ImageVariantsViewerPartialLabels,
  ViewerImage,
} from '../../organisms/image-variants-viewer/ImageVariantsViewer.types';
import ImageVariantsViewer from '../../organisms/image-variants-viewer/ImageVariantsViewer.vue';
import type { EvidenceViewerProps } from './EvidenceViewer.types';

const props = withDefaults(defineProps<Omit<EvidenceViewerProps, 'open' | 'index'>>(), {
  labels: undefined,
  imageViewerLabels: undefined,
  layout: 'focus-side',
  variants: undefined,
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

/**
 * The captures of the story as the collection of the image viewer: one image
 * per station, with what matters in it, so the viewer gives its layouts, its
 * variants and its zoom to all of them.
 */
const images = computed((): ViewerImage[] =>
  props.evidences.map(evidence => ({
    id: `${props.storyId}-${evidence.station}`,
    src: evidence.src,
    label: `${evidence.station}. ${evidence.label}`,
    caption: `${evidence.station}. ${evidence.label}`,
    ...(evidence.focalPoint ? { focalPoint: { ...evidence.focalPoint } } : {}),
  }))
);

const viewerLabels = computed(
  (): ImageVariantsViewerPartialLabels => ({
    ...props.imageViewerLabels,
    imageAlt: current.value
      ? `${current.value.station}. ${current.value.label}, ${props.storyId}: ${current.value.caption}`
      : '',
  })
);

const close = () => {
  open.value = false;
};

const move = (by: number) => {
  const target = index.value + by;
  if (target >= 0 && target < props.evidences.length) index.value = target;
};

/**
 * ← and → belong to this viewer while it is open: the image viewer inside it
 * also moves by them in its immersive layout, and the capture would move twice.
 */
const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    // In full screen, Esc leaves the full screen; the next one closes.
    if (!document.fullscreenElement) close();
    return;
  }
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const target = event.target;
  // The strips of the image viewer and a field walk by the arrows on their own.
  if (
    target instanceof HTMLElement &&
    (target.closest('[role="tablist"]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  ) {
    return;
  }
  event.stopImmediatePropagation();
  move(event.key === 'ArrowRight' ? 1 : -1);
};

/** Where the focus was before opening, to give it back on close. */
let before: Element | null = null;

watch(
  () => [open.value, index.value] as const,
  async ([isOpen], previous) => {
    const wasOpen = previous?.[0] ?? false;
    if (isOpen && !wasOpen) {
      before = document.activeElement;
      document.addEventListener('keydown', onKey, true);
    }
    if (!isOpen && wasOpen) {
      document.removeEventListener('keydown', onKey, true);
      if (before instanceof HTMLElement) before.focus();
      before = null;
    }
    if (isOpen) {
      await nextTick();
      closeButton.value?.focus();
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => document.removeEventListener('keydown', onKey, true));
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
  padding: 16px 72px;
  font-family: var(--storytype-uc-font);
  line-height: 1.5;
}

figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  width: min(1280px, 100%);
  height: calc(100vh - 32px);
  color: #fff;
}

/* The image viewer takes what the caption leaves of the screen. */
.storytype-evidence-viewer__frame {
  flex: 1 1 auto;
  min-height: 0;
  border-radius: 8px;
  overflow: hidden;
}

figcaption {
  align-self: stretch;
  margin-top: 10px;
  font-size: 15px;
  line-height: 1.45;
  flex: none;
  max-height: 110px;
  overflow: auto;
}

.storytype-evidence-viewer__source {
  font:
    13px ui-monospace,
    monospace;
  opacity: 0.75;
}

.storytype-evidence-viewer__arrow,
.storytype-evidence-viewer__close {
  position: fixed;
  border-radius: 50%;
  border: 1px solid #fff6;
  background: #ffffff26;
  color: #fff;
  cursor: pointer;
}

.storytype-evidence-viewer__arrow:hover,
.storytype-evidence-viewer__close:hover {
  background: #ffffff4d;
}

.storytype-evidence-viewer__arrow {
  top: 50%;
  transform: translateY(-50%);
  width: 52px;
  height: 52px;
  font: 600 26px / 1 system-ui;
  display: grid;
  place-items: center;
}

.storytype-evidence-viewer__arrow:disabled {
  visibility: hidden;
}

.storytype-evidence-viewer__arrow--previous {
  left: 12px;
}

.storytype-evidence-viewer__arrow--next {
  right: 12px;
}

.storytype-evidence-viewer__close {
  top: 12px;
  right: 12px;
  width: 40px;
  height: 40px;
  font: 600 20px / 1 system-ui;
}
</style>
