<template>
  <div class="storytype-document-toolbar">
    <span class="storytype-document-toolbar__format" aria-hidden="true"
      >{{ texts.sheetFormat }}</span
    >
    <p class="storytype-document-toolbar__text">
      <strong class="storytype-document-toolbar__title">{{ title }}</strong>
      <span class="storytype-document-toolbar__meta">{{ meta }}</span>
    </p>
    <fieldset class="storytype-document-toolbar__modes">
      <legend class="storytype-uc-sr-only">{{ texts.printMode }}</legend>
      <button
        v-for="mode in PRINT_MODES"
        :key="mode"
        type="button"
        class="storytype-document-toolbar__mode"
        :class="{ 'storytype-document-toolbar__mode--on': mode === printMode }"
        :aria-pressed="mode === printMode"
        :data-print-mode="mode"
        @click="emit('update:printMode', mode)"
      >
        {{ texts.printModes[mode] }}
      </button>
    </fieldset>
    <button type="button" class="storytype-document-toolbar__print" @click="emit('print')">
      {{ texts.print }}
    </button>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { PRINT_MODES } from '../../../composables/use-print-mode/use-print-mode.types';
import { useCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader';
import type { DocumentToolbarEmits, DocumentToolbarProps } from './DocumentToolbar.types';

const props = withDefaults(defineProps<DocumentToolbarProps>(), {
  details: () => [],
  printMode: 'color',
  labels: undefined,
});

const emit = defineEmits<DocumentToolbarEmits>();
const texts = computed(() => useCaseReaderLabels(props.labels));
const meta = computed(() =>
  [texts.value.sheets(props.sheets), texts.value.sheetFormat, ...props.details].join(' · ')
);
</script>

<style scoped>
.storytype-document-toolbar {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  align-items: center;
  padding: 10px 14px;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-surface);
  background: var(--storytype-uc-text);
  border-radius: 12px;
}

.storytype-document-toolbar__format {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 44px;
  font-size: 12px;
  font-weight: 700;
  border: 2px solid currentcolor;
  border-radius: 4px;
}

.storytype-document-toolbar__text {
  display: flex;
  flex: 1 1 200px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  margin: 0;
}

.storytype-document-toolbar__meta {
  font-size: 13px;
  opacity: 0.85;
}

.storytype-document-toolbar__modes {
  display: flex;
  min-width: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid currentcolor;
  border-radius: 999px;
}

.storytype-document-toolbar__mode,
.storytype-document-toolbar__print {
  min-height: 44px;
  padding: 0 14px;
  font: inherit;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.storytype-document-toolbar__mode--on,
.storytype-document-toolbar__print {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-surface);
}

.storytype-document-toolbar__print {
  padding: 0 16px;
  font-weight: 700;
  border-radius: 999px;
}

.storytype-document-toolbar__mode:focus-visible,
.storytype-document-toolbar__print:focus-visible {
  outline: 3px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

@media print {
  .storytype-document-toolbar {
    display: none;
  }
}
</style>
