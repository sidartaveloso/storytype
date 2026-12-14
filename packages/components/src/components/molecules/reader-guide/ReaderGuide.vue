<template>
  <aside class="storytype-reader-guide" :aria-label="text.guide">
    <div v-if="hasPosition || closable" class="storytype-reader-guide__bar">
      <template v-if="hasPosition">
        <Button
          size="sm"
          variant="ghost"
          :icon="ChevronLeft"
          :aria-label="text.previous"
          :disabled="(index ?? 0) <= 0"
          @click="emit('previous')"
        />
        <span class="storytype-reader-guide__position" aria-live="polite">{{ position }}</span>
        <Button
          size="sm"
          variant="ghost"
          :icon="ChevronRight"
          :aria-label="text.next"
          :disabled="(index ?? 0) >= (total ?? 0) - 1"
          @click="emit('next')"
        />
      </template>
      <Button
        v-if="closable"
        class="storytype-reader-guide__close"
        size="sm"
        variant="ghost"
        :icon="X"
        :aria-label="text.close"
        @click="emit('close')"
      />
    </div>
    <div
      ref="body"
      class="storytype-reader-guide__body"
      aria-live="polite"
      :tabindex="scrolls ? 0 : undefined"
    >
      <p v-if="eyebrow" class="storytype-reader-guide__eyebrow">{{ eyebrow }}</p>
      <h2 v-if="item || $slots.title" class="storytype-reader-guide__title">
        <slot name="title" :item="item">{{ item?.title }}</slot>
      </h2>
      <slot />
      <button
        v-if="detailOpen"
        type="button"
        class="storytype-reader-guide__back"
        @click="emit('back')"
      >
        {{ text.back }}
      </button>
    </div>
    <footer v-if="$slots.footer" class="storytype-reader-guide__footer">
      <slot name="footer" />
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight, X } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue';
import Button from '../../atoms/button/Button.vue';
import {
  DEFAULT_READER_GUIDE_LABELS,
  type ReaderGuideEmits,
  type ReaderGuideLabels,
  type ReaderGuideProps,
} from './ReaderGuide.types';

const props = withDefaults(defineProps<ReaderGuideProps>(), {
  item: undefined,
  index: undefined,
  total: undefined,
  eyebrow: undefined,
  detailOpen: false,
  closable: false,
  labels: () => ({}),
  formatPosition: (current: number, total: number) => `${current} of ${total}`,
});
const emit = defineEmits<ReaderGuideEmits>();

// A body that scrolls takes the focus, so the keyboard can scroll it; a short one stays out of the tab order.
const body = ref<HTMLElement>();
const scrolls = ref(false);
function measure(): void {
  const element = body.value;
  scrolls.value = element !== undefined && element.scrollHeight > element.clientHeight + 1;
}
let observer: ResizeObserver | undefined;
onMounted(() => {
  measure();
  if (typeof ResizeObserver === 'undefined' || !body.value) return;
  observer = new ResizeObserver(measure);
  observer.observe(body.value);
  for (const child of Array.from(body.value.children)) observer.observe(child);
});
onUpdated(measure);
onBeforeUnmount(() => observer?.disconnect());

const text = computed(
  (): ReaderGuideLabels => ({ ...DEFAULT_READER_GUIDE_LABELS, ...props.labels })
);
const hasPosition = computed(
  () => props.index !== undefined && props.total !== undefined && props.total > 0
);
const position = computed(() =>
  hasPosition.value ? props.formatPosition((props.index ?? 0) + 1, props.total ?? 0) : ''
);
</script>

<style scoped lang="scss">
.storytype-reader-guide {
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: 100%;
  border: 1px solid var(--storytype-reader-guide-border, #e3e6ef);
  border-radius: 14px;
  background: var(--storytype-reader-guide-background, #f8f8f5);
  color: var(--storytype-reader-guide-color, #1f2937);

  &__bar {
    flex: none;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 10px;
    border-bottom: 1px solid var(--storytype-reader-guide-border, #e3e6ef);
  }

  &__position {
    flex: 1;
    text-align: center;
    font-size: 0.8125rem;
    color: var(--storytype-reader-guide-muted, #4b5468);
  }

  &__close {
    margin-left: auto;
  }

  &__body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 20px 22px 22px;
    font-size: 1.0625rem;
    line-height: 1.6;
  }

  &__eyebrow {
    margin: 0 0 6px;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--storytype-reader-guide-accent, #2563eb);
  }

  &__title {
    margin: 0 0 12px;
    font-size: 1.375rem;
    font-weight: 650;
    line-height: 1.25;
    letter-spacing: normal;
  }

  &__back {
    margin-top: 16px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 0.875rem;
    color: var(--storytype-reader-guide-accent, #2563eb);
    text-decoration: underline;
    cursor: pointer;
  }

  &__footer {
    flex: none;
    padding: 12px 22px 14px;
    border-top: 1px solid var(--storytype-reader-guide-border, #e3e6ef);
    font-size: 0.8125rem;
    line-height: 1.45;
    color: var(--storytype-reader-guide-muted, #4b5468);
  }
}
</style>
