<template>
  <component
    :is="hasSections ? 'nav' : 'div'"
    class="storytype-text-gutter"
    :class="`storytype-text-gutter--${numbering}`"
    :aria-label="hasSections ? text.sections : undefined"
    :aria-hidden="hasSections ? undefined : 'true'"
  >
    <div
      v-if="numbering === 'lines'"
      class="storytype-text-gutter__lines"
      :style="{ lineHeight: `${lineHeight}px` }"
      aria-hidden="true"
    >
      <span
        v-for="line in lineCount"
        :key="line"
        class="storytype-text-gutter__number"
        :class="{ 'storytype-text-gutter__number--under-chip': linesUnderChip.has(line) }"
        >{{ line }}</span
      >
    </div>
    <template v-for="mark in drawn" :key="mark.position">
      <button
        v-if="mark.section"
        type="button"
        class="storytype-text-gutter__chip"
        :style="{ top: `${tops[mark.position]}px` }"
        :tabindex="focusable ? undefined : -1"
        :title="mark.section.description"
        :aria-label="text.goTo(mark.section.description)"
        @mousedown="keepFocus"
        @click="emit('go', mark.section)"
      >
        {{ mark.section.chip }}
      </button>
      <span
        v-else-if="numbering === 'paragraphs'"
        class="storytype-text-gutter__number storytype-text-gutter__number--placed"
        :style="{ top: `${tops[mark.position]}px` }"
        aria-hidden="true"
        >{{ mark.number }}</span
      >
    </template>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { TextGutterEmits, TextGutterLabels, TextGutterProps } from './TextGutter.types';
import { TEXT_GUTTER_LABELS } from './TextGutter.types';

const props = withDefaults(defineProps<TextGutterProps>(), {
  numbering: 'paragraphs',
  lineCount: 0,
  lineHeight: 24,
  focusable: true,
  labels: undefined,
});

const emit = defineEmits<TextGutterEmits>();

/** The chip is used with the mouse without taking the focus from the text beside it. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

const text = computed((): TextGutterLabels => ({ ...TEXT_GUTTER_LABELS, ...props.labels }));

/** Only what has a height: a mark the text has not measured yet has no place to go. */
const drawn = computed(() => props.marks.filter(mark => props.tops[mark.position] !== undefined));

const hasSections = computed(() => drawn.value.some(mark => mark.section !== undefined));

/** By line, the chip covers the number of the line it sits on. */
const linesUnderChip = computed(() => {
  const lines = new Set<number>();
  if (props.numbering !== 'lines' || props.lineHeight <= 0) return lines;
  for (const mark of drawn.value) {
    const top = props.tops[mark.position];
    if (mark.section && top !== undefined) lines.add(Math.floor(top / props.lineHeight) + 1);
  }
  return lines;
});
</script>

<style scoped>
.storytype-text-gutter {
  position: relative;
  box-sizing: border-box;
  width: var(--storytype-text-gutter-width, 44px);
  min-height: 100%;
  padding-right: var(--storytype-text-gutter-gap, 10px);
  border-right: 1px solid var(--storytype-text-gutter-rule, #d9dee8);
  font-family: var(--storytype-text-gutter-font, system-ui, -apple-system, 'Segoe UI', sans-serif);
  font-size: var(--storytype-text-gutter-size, 11.5px);
  user-select: none;
}

.storytype-text-gutter__lines {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.storytype-text-gutter__number {
  color: var(--storytype-text-gutter-number, #5f6880);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.storytype-text-gutter__number--under-chip {
  visibility: hidden;
}

.storytype-text-gutter__number--placed,
.storytype-text-gutter__chip {
  position: absolute;
  right: var(--storytype-text-gutter-gap, 10px);
  transform: translateY(-50%);
  line-height: 1;
}

/* Never colour alone: the chip is a box with a border, the number is bare. */
.storytype-text-gutter__chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: 28px;
  max-width: 100%;
  height: 22px;
  margin: 0;
  padding: 0 5px;
  border: 1px solid var(--storytype-text-gutter-chip-border, #c3c9d6);
  border-radius: var(--storytype-text-gutter-chip-radius, 6px);
  background: var(--storytype-text-gutter-chip, #eef1f6);
  color: var(--storytype-text-gutter-chip-text, #2f3857);
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  cursor: pointer;
}

.storytype-text-gutter__chip:hover {
  border-color: var(--storytype-text-gutter-accent, #2c3f91);
  background: var(--storytype-text-gutter-chip-hover, #e2e7f7);
}

.storytype-text-gutter__chip:focus-visible {
  outline: 2px solid var(--storytype-text-gutter-accent, #2c3f91);
  outline-offset: 1px;
}

@media print {
  .storytype-text-gutter {
    display: none;
  }
}
</style>
