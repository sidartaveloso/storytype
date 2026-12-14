<template>
  <div
    class="storytype-document-sheet"
    :class="{
      'storytype-document-sheet--desk': desk,
      'storytype-document-sheet--scroll': scroll,
    }"
    :tabindex="scroll ? 0 : undefined"
  >
    <article class="storytype-document-sheet__sheet" :aria-label="text.sheet">
      <slot />
    </article>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { DocumentSheetLabels, DocumentSheetProps } from './DocumentSheet.types';
import { DOCUMENT_SHEET_LABELS } from './DocumentSheet.types';

const props = withDefaults(defineProps<DocumentSheetProps>(), {
  desk: true,
  scroll: false,
  labels: undefined,
});

const text = computed((): DocumentSheetLabels => ({ ...DOCUMENT_SHEET_LABELS, ...props.labels }));
</script>

<style scoped>
.storytype-document-sheet {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

/* The desk: one flat background, edge to edge, with the sheet as the only box on it. */
.storytype-document-sheet--desk {
  padding: var(--storytype-document-sheet-desk-padding, 24px);
  background: var(--storytype-document-sheet-desk, #eef0f4);
}

.storytype-document-sheet--scroll {
  height: 100%;
  overflow: auto;
}

/* The desk that scrolls takes the focus, so the keyboard scrolls a text that is only read. */
.storytype-document-sheet--scroll:focus-visible {
  outline: 2px solid var(--storytype-document-sheet-focus, #2c3f91);
  outline-offset: -2px;
}

.storytype-document-sheet__sheet {
  box-sizing: border-box;
  width: 100%;
  max-width: var(--storytype-document-sheet-width, 820px);
  min-height: var(--storytype-document-sheet-min-height, 0);
  margin: 0 auto;
  padding: var(--storytype-document-sheet-padding, 32px 40px);
  /* A sheet of paper: square corners. */
  border: 1px solid var(--storytype-document-sheet-border, #d9dee8);
  border-radius: 0;
  background: var(--storytype-document-sheet-paper, #ffffff);
  box-shadow: var(--storytype-document-sheet-shadow, 0 1px 3px rgba(15, 35, 55, 0.12));
  color: var(--storytype-document-sheet-text, #1c2333);
  font-family: var(
    --storytype-document-sheet-font,
    system-ui,
    -apple-system,
    'Segoe UI',
    sans-serif
  );
}

.storytype-document-sheet--scroll .storytype-document-sheet__sheet {
  min-height: 100%;
}

@media (max-width: 600px) {
  .storytype-document-sheet--desk {
    padding: var(--storytype-document-sheet-desk-padding, 8px);
  }

  .storytype-document-sheet__sheet {
    padding: var(--storytype-document-sheet-padding, 20px 16px);
  }
}

@media print {
  .storytype-document-sheet--desk {
    padding: 0;
    background: none;
  }

  .storytype-document-sheet--scroll {
    height: auto;
    overflow: visible;
  }

  .storytype-document-sheet__sheet {
    max-width: none;
    border: 0;
    box-shadow: none;
  }
}
</style>
