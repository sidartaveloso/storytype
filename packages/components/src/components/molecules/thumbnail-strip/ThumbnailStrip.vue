<template>
  <div class="storytype-thumbnail-strip" :class="classes" :style="rootStyle">
    <div v-if="label || showCounter" class="storytype-thumbnail-strip__header">
      <span v-if="label" class="storytype-thumbnail-strip__label">{{ label }}</span>
      <span v-if="showCounter" class="storytype-thumbnail-strip__counter">{{ counterText }}</span>
    </div>

    <div class="storytype-thumbnail-strip__body">
      <button
        v-if="navigable"
        type="button"
        class="storytype-thumbnail-strip__arrow storytype-thumbnail-strip__arrow--previous"
        tabindex="-1"
        :disabled="!circular && currentIndex <= 0"
        :aria-label="previousText"
        :title="previousText"
        @click="step(-1)"
      >
        {{ previousGlyph }}
      </button>

      <div
        ref="trackRef"
        class="storytype-thumbnail-strip__track"
        role="tablist"
        :aria-label="ariaLabel ?? label"
        :aria-orientation="orientation"
        @keydown="onKeydown"
      >
        <button
          v-for="(item, i) in items"
          :key="item.id"
          ref="itemsRef"
          type="button"
          role="tab"
          class="storytype-thumbnail-strip__item"
          :class="{
            'storytype-thumbnail-strip__item--selected': i === currentIndex,
            'storytype-thumbnail-strip__item--dragging': i === dragging,
            'storytype-thumbnail-strip__item--target': i === target && target !== dragging,
          }"
          :aria-selected="i === currentIndex"
          :tabindex="i === currentIndex ? 0 : -1"
          :aria-label="item.alt ?? item.label"
          :aria-describedby="reorderable && reorderHint ? hintId : undefined"
          :data-id="item.id"
          :draggable="reorderable ? 'true' : undefined"
          @click="select(i)"
          @dragstart="onDragStart(i, $event)"
          @dragover="onDragOver(i, $event)"
          @drop="onDrop(i, $event)"
          @dragend="clearDrag"
        >
          <span class="storytype-thumbnail-strip__thumbnail">
            <slot name="thumbnail" :item="item" :index="i" :selected="i === currentIndex"></slot>
          </span>
          <span v-if="showLabels && item.label" class="storytype-thumbnail-strip__item-label">
            {{ item.label }}
          </span>
        </button>
      </div>

      <span v-if="reorderable && reorderHint" :id="hintId" class="storytype-thumbnail-strip__hint">
        {{ reorderHint }}
      </span>

      <button
        v-if="navigable"
        type="button"
        class="storytype-thumbnail-strip__arrow storytype-thumbnail-strip__arrow--next"
        tabindex="-1"
        :disabled="!circular && currentIndex >= items.length - 1"
        :aria-label="nextText"
        :title="nextText"
        @click="step(1)"
      >
        {{ nextGlyph }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from 'vue';
import type { ThumbnailStripEmits, ThumbnailStripProps } from './ThumbnailStrip.types';
import { THUMBNAIL_DRAG_TYPE, THUMBNAIL_HEIGHT, THUMBNAIL_WIDTH } from './ThumbnailStrip.types';

const props = withDefaults(defineProps<ThumbnailStripProps>(), {
  modelValue: 0,
  label: undefined,
  ariaLabel: undefined,
  counter: true,
  formatCounter: undefined,
  showLabels: false,
  circular: true,
  appearance: 'flat',
  orientation: 'horizontal',
  thumbnailWidth: THUMBNAIL_WIDTH,
  thumbnailHeight: THUMBNAIL_HEIGHT,
  previousText: 'Previous',
  nextText: 'Next',
  reorderable: false,
  reorderHint: undefined,
});

const emit = defineEmits<ThumbnailStripEmits>();

/** The list shrank (or the index came out of range): clamp it instead of vanishing. */
const currentIndex = computed(() =>
  Math.min(Math.max(props.modelValue, 0), Math.max(props.items.length - 1, 0))
);

const navigable = computed(() => props.items.length > 1);

const showCounter = computed(() => props.counter && navigable.value);

const counterText = computed(() =>
  props.formatCounter
    ? props.formatCounter(currentIndex.value + 1, props.items.length)
    : `${currentIndex.value + 1} / ${props.items.length}`
);

/** In a column the arrows point up and down, not to the sides. */
const previousGlyph = computed(() => (props.orientation === 'vertical' ? '⌃' : '‹'));
const nextGlyph = computed(() => (props.orientation === 'vertical' ? '⌄' : '›'));

const classes = computed(() => [
  `storytype-thumbnail-strip--${props.appearance}`,
  `storytype-thumbnail-strip--${props.orientation}`,
]);

const rootStyle = computed(() => ({
  '--storytype-thumbnail-strip-thumbnail-width': `${props.thumbnailWidth}px`,
  '--storytype-thumbnail-strip-thumbnail-height': `${props.thumbnailHeight}px`,
}));

function select(index: number) {
  if (index === currentIndex.value) return;
  emit('update:modelValue', index);
}

function step(delta: number) {
  const total = props.items.length;
  if (total < 2) return;

  const raw = currentIndex.value + delta;
  if (!props.circular && (raw < 0 || raw >= total)) return;

  select((raw + total) % total);
}

/** The keyboard of the tablist pattern: the arrows walk, Home/End go to the ends. */
function onKeydown(event: KeyboardEvent) {
  const vertical = props.orientation === 'vertical';
  const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
  const next = vertical ? 'ArrowDown' : 'ArrowRight';

  if (props.reorderable && event.altKey && (event.key === previous || event.key === next)) {
    event.preventDefault();
    moveWithKeyboard(event.key === previous ? -1 : 1);
    return;
  }

  if (event.key === previous) step(-1);
  else if (event.key === next) step(1);
  else if (event.key === 'Home') select(0);
  else if (event.key === 'End') select(props.items.length - 1);
  else return;

  event.preventDefault();
}

// ─── Reorder ─────────────────────────────────────────────────────────────────

const hintId = useId();
const dragging = ref<number | null>(null);
const target = ref<number | null>(null);

/** Id of the item the keyboard has just moved: the focus goes after it. */
let pendingFocus: string | null = null;

function isInternalDrag(event: DragEvent): boolean {
  return dragging.value !== null || !!event.dataTransfer?.types?.includes(THUMBNAIL_DRAG_TYPE);
}

function onDragStart(index: number, event: DragEvent) {
  if (!props.reorderable) return;
  dragging.value = index;
  if (event.dataTransfer) {
    event.dataTransfer.setData(THUMBNAIL_DRAG_TYPE, String(index));
    event.dataTransfer.effectAllowed = 'move';
  }
}

function onDragOver(index: number, event: DragEvent) {
  if (!props.reorderable || !isInternalDrag(event)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  target.value = index;
}

function onDrop(index: number, event: DragEvent) {
  if (!props.reorderable || !isInternalDrag(event)) return;
  event.preventDefault();
  // The area around may accept a dropped file; this is not a file.
  event.stopPropagation();

  const raw = dragging.value ?? Number(event.dataTransfer?.getData(THUMBNAIL_DRAG_TYPE));
  clearDrag();
  if (Number.isInteger(raw) && raw !== index) emit('reorder', raw, index);
}

function clearDrag() {
  dragging.value = null;
  target.value = null;
}

function moveWithKeyboard(delta: number) {
  const from = currentIndex.value;
  const to = from + delta;
  if (to < 0 || to >= props.items.length) return;
  pendingFocus = props.items[from]?.id ?? null;
  emit('reorder', from, to);
}

const itemsRef = useTemplateRef<HTMLElement[]>('itemsRef');
const trackRef = useTemplateRef<HTMLElement>('trackRef');

/**
 * A real roving tabindex: only the selected tab is a Tab stop, so when the
 * selection changes the FOCUS has to go along — otherwise it stays on a tab
 * with tabindex -1 and the ring shows in the wrong place. But only when the
 * focus is already in the track (the change came from the keyboard here): a
 * selection coming from outside (an arrow beside the picture, a global
 * shortcut) must not steal the focus from someone typing elsewhere.
 *
 * `scrollIntoView` does not exist in jsdom — hence the optional chaining.
 */
watch(
  currentIndex,
  i => {
    const tab = itemsRef.value?.[i];
    if (!tab) return;
    tab.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    if (trackRef.value?.contains(document.activeElement)) tab.focus();
  },
  // post: the DOM already reflects the new selection when the scroll/focus is asked
  { flush: 'post' }
);

/**
 * Moving the node of the item in the DOM takes the focus off it in Chromium;
 * whoever reordered with the keyboard expects to stay on the same thumbnail,
 * now at its new position.
 */
watch(
  () => props.items.map(i => i.id),
  async () => {
    const id = pendingFocus;
    pendingFocus = null;
    if (!id) return;
    await nextTick();
    itemsRef.value?.find(el => el.dataset.id === id)?.focus();
  },
  { flush: 'post' }
);
</script>

<style scoped lang="scss">
/*
 * Overridable from any ancestor or from the strip itself. Without its own
 * value, each one takes the one shared by the image viewer family.
 */
$text: var(--storytype-thumbnail-strip-text, var(--storytype-image-viewer-text, #e2e8f0));
$text-muted: var(
  --storytype-thumbnail-strip-text-muted,
  var(--storytype-image-viewer-text-muted, #94a3b8)
);
$accent: var(--storytype-thumbnail-strip-accent, var(--storytype-image-viewer-accent, #3b82f6));
$border-hover: var(
  --storytype-thumbnail-strip-border-hover,
  var(--storytype-image-viewer-border-hover, rgba(148, 163, 184, 0.4))
);
$overlay: var(
  --storytype-thumbnail-strip-overlay,
  var(--storytype-image-viewer-overlay-medium, rgba(2, 6, 23, 0.7))
);
$thumbnail-background: var(
  --storytype-thumbnail-strip-thumbnail-background,
  var(--storytype-image-viewer-background-deep, #020617)
);
/* Set by the props `thumbnailWidth` and `thumbnailHeight`, on the strip itself. */
$thumbnail-width: var(--storytype-thumbnail-strip-thumbnail-width);
$thumbnail-height: var(--storytype-thumbnail-strip-thumbnail-height);

.storytype-thumbnail-strip {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;

  /* Over a picture: a translucent card with its own breathing room. */
  &--overlay {
    padding: 10px 12px;
    border-radius: 10px;
    background: $overlay;
    backdrop-filter: blur(6px);
  }

  &__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-width: 0;
  }

  &__label,
  &__counter {
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: $text-muted;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__body {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  &__track {
    display: flex;
    gap: 10px;
    min-width: 0;
    overflow-x: auto;
    scroll-snap-type: x proximity;

    /*
      It scrolls, but with no bar in sight: on a strip the bar cut the thumbnail
      and cluttered an element that is nearly all picture. The affordance that
      there is more content is not lost — the arrows ‹ › (⌃ ⌄ when vertical)
      are still there and are the expected way, the keyboard included.
    */
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* legacy Edge */

    &::-webkit-scrollbar {
      display: none; /* Chromium, Safari */
    }
  }

  /*
    When vertical the strip becomes an item of a column of limited height (a
    side column, which may stack TWO strips). There the scrolling only engages
    on the track if EVERY flex ancestor between it and the sized box gives up
    the automatic floor (`min-height: auto`) — without that the track keeps the
    height of its content and LEAKS out of its own strip, falling over whatever
    comes next. Only a real browser shows it: jsdom computes no layout and would
    pass with the defect.
  */
  &--vertical {
    min-height: 0;
  }

  &--vertical &__body {
    flex-direction: column;
    align-items: stretch;
    min-height: 0;
  }

  &--vertical &__track {
    flex-direction: column;
    overflow-x: hidden;
    overflow-y: auto;
    min-height: 0;
    scroll-snap-type: y proximity;
  }

  &__item {
    appearance: none;
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 0;
    border: none;
    background: transparent;
    color: $text-muted;
    font-size: 12px;
    cursor: pointer;
    scroll-snap-align: center;

    &[draggable='true'] {
      cursor: grab;
    }
  }

  &__thumbnail {
    display: block;
    position: relative;
    inline-size: $thumbnail-width;
    block-size: $thumbnail-height;
    border-radius: 6px;
    overflow: hidden;
    background: $thumbnail-background;
    /* The ring sits on the box of the thumbnail, not on the button: the label
       below stays out of the selected rectangle. */
    box-shadow: 0 0 0 2px transparent;
    transition: box-shadow 0.15s ease;
  }

  &__item:hover &__thumbnail {
    box-shadow: 0 0 0 2px $border-hover;
  }

  &__item--selected &__thumbnail {
    box-shadow: 0 0 0 2px $accent;
  }

  &__item--selected {
    color: $accent;
  }

  &__item:focus-visible &__thumbnail {
    box-shadow:
      0 0 0 2px $accent,
      0 0 0 4px $overlay;
  }

  &__item-label {
    max-inline-size: $thumbnail-width;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__item--dragging {
    opacity: 0.5;
  }

  &__item--target &__thumbnail {
    box-shadow:
      0 0 0 2px $accent,
      0 0 0 5px $border-hover;
  }

  &__hint {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  &__arrow {
    appearance: none;
    flex: none;
    inline-size: 28px;
    block-size: 44px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: $text;
    font-size: 22px;
    line-height: 1;
    cursor: pointer;

    &:hover:not(:disabled) {
      background: $overlay;
    }

    &:disabled {
      opacity: 0.35;
      cursor: default;
    }
  }
}
</style>
