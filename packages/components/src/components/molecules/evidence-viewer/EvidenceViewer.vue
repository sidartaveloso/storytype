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
        <div class="storytype-evidence-viewer__frame">
          <img
            :src="current.src"
            :alt="`${current.station}. ${current.label}, ${storyId}: ${current.caption}`"
          />
        </div>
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
import type { EvidenceViewerProps } from './EvidenceViewer.types';

const props = withDefaults(defineProps<Omit<EvidenceViewerProps, 'open' | 'index'>>(), {
  labels: undefined,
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

const close = () => {
  open.value = false;
};

const move = (by: number) => {
  const target = index.value + by;
  if (target >= 0 && target < props.evidences.length) index.value = target;
};

const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') close();
  else if (event.key === 'ArrowRight') move(1);
  else if (event.key === 'ArrowLeft') move(-1);
};

/** Where the focus was before opening, to give it back on close. */
let before: Element | null = null;

watch(
  () => [open.value, index.value] as const,
  async ([isOpen], previous) => {
    const wasOpen = previous?.[0] ?? false;
    if (isOpen && !wasOpen) {
      before = document.activeElement;
      document.addEventListener('keydown', onKey);
    }
    if (!isOpen && wasOpen) {
      document.removeEventListener('keydown', onKey);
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
  padding: 16px 72px;
  font-family: var(--storytype-uc-font);
  line-height: 1.5;
}

figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: min(1280px, 100%);
  max-height: calc(100vh - 32px);
  color: #fff;
}

.storytype-evidence-viewer__frame {
  position: relative;
  display: flex;
  justify-content: center;
  min-height: 0;
}

img {
  display: block;
  max-width: 100%;
  max-height: calc(100vh - 170px);
  width: auto;
  height: auto;
  border-radius: 8px;
}

figcaption {
  align-self: stretch;
  margin-top: 10px;
  font-size: 15px;
  line-height: 1.45;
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
