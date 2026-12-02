<template>
  <div class="storytype-print-sheet-grid" :class="modeClass">
    <!--
      The sheet's stylesheet is global on purpose: it holds the `@page` rule and
      has to reach an inlined fragment's markup, neither of which a scoped style
      can address.
    -->
    <component :is="'style'" v-if="css" v-text="css" />

    <p
      v-if="layout.status === 'does-not-fit'"
      class="storytype-print-sheet-grid__notice"
      role="alert"
    >
      {{ texts.doesNotFit }}
    </p>

    <template v-else>
      <section v-for="(page, pageIndex) in pages" :key="pageIndex" :class="classNames.page">
        <div :class="classNames.grid">
          <div v-for="(cell, cellIndex) in page" :key="cell.key" :class="classNames.cell">
            <template v-if="cropMarks">
              <span
                v-for="corner in CORNERS"
                :key="corner"
                :class="[classNames.mark, `${classNames.mark}--${corner}`]"
                aria-hidden="true"
              ></span>
            </template>
            <div :class="`${classNames.cell}__content`">
              <slot name="content" :cell="cell" :index="pageIndex * perPage + cellIndex">
                <iframe
                  v-if="cell.source.kind === 'frame'"
                  :class="`${classNames.cell}__frame`"
                  :src="cell.source.url"
                  :title="texts.frameTitle"
                  loading="eager"
                ></iframe>
                <!--
                  The fragment is the caller's markup, inlined as given: it must
                  come from a source the caller trusts, like any v-html.
                -->
                <div
                  v-else-if="cell.source.kind === 'fragment'"
                  :class="`${classNames.cell}__fragment`"
                  v-html="fragments.get(cell.source.html)?.body ?? ''"
                ></div>
                <div v-else :class="`${classNames.cell}__empty`">{{ texts.empty }}</div>
              </slot>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, type WatchStopHandle, watch } from 'vue';
import { PRINT_MODE_BW_CLASS } from '../../../composables/use-print-mode';
import {
  adoptFragmentCss,
  type ReleaseFragmentCss,
  type SplitFragment,
  splitFragment,
} from '../../../utils/print-fragment';
import { computeSheetGrid, paginate, sheetCss } from '../../../utils/print-geometry';
import {
  DEFAULT_PRINT_SHEET_GRID_LABELS,
  PRINT_SHEET_GRID_CLASS_NAMES,
  type PrintSheetGridEmits,
  type PrintSheetGridLayout,
  type PrintSheetGridProps,
  type PrintSheetGridSlots,
} from './PrintSheetGrid.types';

const props = withDefaults(defineProps<PrintSheetGridProps>(), {
  cropMarks: true,
  maxColumns: undefined,
  printMode: 'color',
  labels: () => ({}),
});

const emit = defineEmits<PrintSheetGridEmits>();
defineSlots<PrintSheetGridSlots>();

const CORNERS = ['tl', 'tr', 'bl', 'br'] as const;
const classNames = PRINT_SHEET_GRID_CLASS_NAMES;

const texts = computed(() => ({ ...DEFAULT_PRINT_SHEET_GRID_LABELS, ...props.labels }));
const modeClass = computed(() => (props.printMode === 'bw' ? PRINT_MODE_BW_CLASS : ''));

const layout = computed<PrintSheetGridLayout>(() => {
  try {
    const grid = computeSheetGrid(props.paper, props.cell, props.maxColumns);
    return {
      status: 'ready',
      grid,
      pageCount: Math.ceil(props.cells.length / grid.perPage),
    };
  } catch (error) {
    return {
      status: 'does-not-fit',
      message: error instanceof Error ? error.message : String(error),
    };
  }
});

watch(layout, value => emit('layout', value), { immediate: true });

const perPage = computed(() => (layout.value.status === 'ready' ? layout.value.grid.perPage : 0));
const pages = computed(() => (perPage.value ? paginate(props.cells, perPage.value) : []));

const css = computed(() =>
  layout.value.status === 'ready'
    ? sheetCss(props.paper, props.cell, layout.value.grid, classNames)
    : ''
);

/** Each distinct fragment taken apart once: copies of an item share it. */
const fragments = computed(() => {
  const split = new Map<string, SplitFragment>();
  for (const { source } of props.cells) {
    if (source.kind === 'fragment' && !split.has(source.html)) {
      split.set(source.html, splitFragment(source.html));
    }
  }
  return split;
});

/*
 * One copy of each fragment stylesheet in the document, however many cells
 * use it; released when no cell needs it any more, and when the sheet goes.
 * Only in the browser: there is no document to adopt into on a server.
 */
const releases = new Map<string, ReleaseFragmentCss>();
let stopAdopting: WatchStopHandle | undefined;

function adopt(styles: readonly string[]): void {
  const wanted = new Set(styles);
  for (const [style, release] of releases) {
    if (!wanted.has(style)) {
      release();
      releases.delete(style);
    }
  }
  for (const style of wanted) {
    if (!releases.has(style)) releases.set(style, adoptFragmentCss(style));
  }
}

onMounted(() => {
  stopAdopting = watch(
    () => [...fragments.value.values()].map(fragment => fragment.css).filter(Boolean),
    adopt,
    { immediate: true }
  );
});

onBeforeUnmount(() => {
  stopAdopting?.();
  adopt([]);
});
</script>

<style scoped>
.storytype-print-sheet-grid__notice {
  margin: 0;
  padding: 12px 16px;
  border: 1px solid #e0b4b4;
  border-radius: 8px;
  background: #fff6f6;
  color: #8a1f1f;
  font:
    14px / 1.4 system-ui,
    sans-serif;
}

@media screen {
  .storytype-print-sheet-grid :deep(.storytype-print-page) {
    box-shadow: 0 12px 35px rgba(15, 35, 55, 0.14);
  }
}
</style>
