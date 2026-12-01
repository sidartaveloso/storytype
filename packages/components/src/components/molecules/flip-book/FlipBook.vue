<!--
  Adapted from flipbook-vue 1.0.0-beta.4 (https://github.com/ts1/flipbook-vue),
  MIT, © 2019-2023 Takeshi Sone; see LICENSE-FLIPBOOK-VUE.md.

  The turning leaf, with one page open (the original's singlePage) or two
  across the spine, the cover alone on the right, and the centring of the
  cover and of the last page. Reading goes to the right. No zoom, mouse wheel,
  high-resolution image or loading image.

  With the spine at the top (`binding: 'top'`), the same drawing happens in a
  flip space with x and y swapped, and a reflection across the diagonal
  (TRANSPOSE) brings it upright; the page images get the same reflection
  again, which sets them the right way round. The side-bound book draws
  exactly as before.
-->
<template>
  <div
    ref="root"
    class="storytype-flip-book"
    :class="{ 'storytype-flip-book--dragging': dragging, 'storytype-flip-book--top': top }"
    :style="rootStyle"
    :data-page="firstVisible ?? undefined"
    :data-open-pages="pagesOnScreen"
    aria-hidden="true"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @lostpointercapture="onPointerUp"
  >
    <div class="storytype-flip-book__stage" :style="stageStyle">
      <img
        v-if="leftUrl !== null"
        ref="leftImage"
        class="storytype-flip-book__page storytype-flip-book__page--left"
        :src="leftUrl"
        alt=""
        draggable="false"
        :style="leftStyle"
        @load="onLoad"
        @error="checkImages"
      />
      <img
        v-if="rightUrl !== null"
        ref="rightImage"
        class="storytype-flip-book__page storytype-flip-book__page--right"
        :src="rightUrl"
        alt=""
        draggable="false"
        :style="rightStyle"
        @load="onLoad"
        @error="checkImages"
      />
      <div
        v-if="drawnStrips.length > 0"
        class="storytype-flip-book__turn"
        :style="{ opacity: opacity }"
      >
        <div
          v-for="strip in drawnStrips"
          :key="strip.key"
          class="storytype-flip-book__strip"
          :class="{ 'storytype-flip-book__strip--plain': strip.background === null }"
          :style="stripStyle(strip)"
        >
          <div
            v-if="top && strip.background !== null"
            class="storytype-flip-book__strip-image"
            :style="{
              backgroundImage: strip.background,
              backgroundSize: `${pageHeight}px ${pageWidth}px`,
              backgroundPosition: transposedPosition(strip.backgroundPosition),
              width: pageHeightPx,
              height: stripWidthPx,
              transform: TRANSPOSE,
              transformOrigin: '0 0',
            }"
          />
          <div
            v-show="strip.lighting !== ''"
            class="storytype-flip-book__light"
            :style="{ backgroundImage: strip.lighting }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  dragInFlipSpace,
  ease,
  type FlipDirection,
  type FlipParameters,
  faceStrips,
  horizontalExtent,
  type LeafStrip,
  type PagesOnScreen,
  sizeInFlipSpace,
  stripWidth,
  TRANSPOSE,
  transposedPosition,
  turnOpacity,
} from '../../../utils/page-flip';
import type { FlipBookEmits, FlipBookProps } from './FlipBook.types';

const props = withDefaults(defineProps<FlipBookProps>(), {
  durationMs: 900,
  maxPassageMs: 1800,
  strips: 10,
  perspective: 2400,
  ambient: 0.4,
  gloss: 0.6,
  binding: 'side',
  openPages: 'auto',
  twoPageMinWidth: 640,
  cover: true,
});
const emit = defineEmits<FlipBookEmits>();

/** How far the pointer travels, in px, before the leaf starts to turn (the swipeMin). */
const MIN_SWIPE_PX = 3;
/** Released before this progress, the leaf goes back; after it, the flip completes. */
const COMPLETE_THRESHOLD = 1 / 4;
/** On every frame, the book moves this fraction of what is left to the centre. */
const CENTERING_STEP = 0.1;

/** Who asked for the flip: the user (dragging) is told at the end; the prop is not. */
type Origin = 'user' | 'prop';
/**
 * Where the flip stands: following the pointer, going to the end, going back
 * to the start, or waiting for the pages underneath to load so the leaf can go.
 */
type Phase = 'dragging' | 'completing' | 'reverting' | 'finishing';

const root = ref<HTMLDivElement>();
const leftImage = ref<HTMLImageElement | null>(null);
const rightImage = ref<HTMLImageElement | null>(null);

/** The spine at the top: everything below is measured in flip space (x and y swapped). */
const top = computed(() => props.binding === 'top');

/** The width and height of the book in flip space: on the side, those of the screen. */
const width = ref(0);
const measuredHeight = ref(0);
/** The aspect of the page images, on screen. */
const aspect = ref<{ readonly width: number; readonly height: number }>();
/** The same aspect in flip space. */
const flipAspect = computed(() =>
  aspect.value ? sizeInFlipSpace(props.binding, aspect.value) : undefined
);

const pagesOnScreen = computed<PagesOnScreen>(() => {
  if (props.openPages !== 'auto') return props.openPages;
  if (top.value) return 1;
  return width.value >= props.twoPageMinWidth ? 2 : 1;
});

/*
 * Positions in the book, as in the original: with a cover, position 0 is empty
 * (to the left of the cover) and page i takes position i + 1; without a cover,
 * the position is the page. With two open, a pair always starts on an even
 * position.
 */
const coverGap = computed(() => (props.cover ? 1 : 0));
const positionCount = computed(() => props.pages.length + coverGap.value);
const urlAt = (position: number): string | null => {
  const page = position - coverGap.value;
  return page >= 0 ? (props.pages[page] ?? null) : null;
};
const spreadPosition = (page: number): number => {
  const position = page + coverGap.value;
  return pagesOnScreen.value === 2 ? Math.floor(position / 2) * 2 : position;
};
/** The first visible page of the pair starting at `position`, or null. */
const firstOfSpread = (position: number): number | null => {
  const candidates = pagesOnScreen.value === 2 ? [position, position + 1] : [position];
  const taken = candidates.find(p => urlAt(p) !== null);
  return taken === undefined ? null : taken - coverGap.value;
};

/** The page the book should show if it switches from one to two open. */
let referencePage = props.page;
/** The pair open for the caller (the original's currentPage): changes at the end of the flip. */
const currentPosition = ref(spreadPosition(props.page));
/** The still pages, under the turning leaf (firstPage and secondPage). */
const leftPosition = ref(currentPosition.value);
const rightPosition = ref(currentPosition.value + 1);

const leftUrl = computed(() => urlAt(leftPosition.value));
const rightUrl = computed(() => (pagesOnScreen.value === 2 ? urlAt(rightPosition.value) : null));
const firstVisible = computed(() => firstOfSpread(currentPosition.value));

const direction = ref<FlipDirection | null>(null);
const progress = ref(0);
const frontImage = ref<string | null>(null);
const backImage = ref<string | null>(null);
const dragging = ref(false);

let origin: Origin = 'prop';
let phase: Phase = 'completing';
/** Changes on every flip and at its end: whatever was scheduled for another one goes quiet. */
let flipId = 0;
let waitingForImages = false;
/** The page asked for by the prop while a flip had not finished. */
let pending: number | null = null;
/**
 * Where the prop sent the book, when it is far: the leaves pass one by one
 * until the pair there, each in its share of the passage time.
 */
let destination: {
  readonly position: number;
  readonly msPerLeaf: number;
} | null = null;
/** The duration of the flip under way: the prop's, or that of one leaf of the passage. */
let flipDuration = props.durationMs;
let dragStart: { readonly x: number; readonly y: number } | null = null;
const scheduledFrames = new Set<number>();
let stopMeasuring: (() => void) | null = null;

const pageWidth = computed(() => Math.floor(width.value / pagesOnScreen.value));
const pageHeight = computed(() =>
  flipAspect.value
    ? Math.round((pageWidth.value * flipAspect.value.height) / flipAspect.value.width)
    : Math.round(measuredHeight.value)
);
const marginX = computed(() => (width.value - pageWidth.value * pagesOnScreen.value) / 2);
const rootStyle = computed(() => {
  if (!aspect.value) return {};
  const { width: w, height: h } = aspect.value;
  const n = pagesOnScreen.value;
  return { aspectRatio: top.value ? `${w} / ${h * n}` : `${w * n} / ${h}` };
});
/**
 * A page lying flat at `left` (in flip space). With the spine at the top, the
 * image is laid out on screen orientation and reflected: the stage reflects it
 * again, and it stands upright.
 */
const pageStyle = (left: number) =>
  top.value
    ? {
        left: `${left}px`,
        width: `${pageHeight.value}px`,
        height: `${pageWidth.value}px`,
        transform: TRANSPOSE,
        transformOrigin: '0 0',
      }
    : {
        left: `${left}px`,
        width: `${pageWidth.value}px`,
        height: `${pageHeight.value}px`,
      };
const leftStyle = computed(() => pageStyle(marginX.value));
const rightStyle = computed(() => pageStyle(width.value / 2));

const flipFaces = computed(() => {
  if (direction.value === null) return null;
  const parameters: FlipParameters = {
    direction: direction.value,
    progress: progress.value,
    pagesOnScreen: pagesOnScreen.value,
    viewWidth: width.value,
    pageWidth: pageWidth.value,
    pageHeight: pageHeight.value,
    marginX: marginX.value,
    marginY: 0,
    strips: props.strips,
    perspective: props.perspective,
    ambient: props.ambient,
    gloss: props.gloss,
    frontImage: frontImage.value,
    backImage: backImage.value,
  };
  return {
    front: faceStrips('front', parameters),
    back: faceStrips('back', parameters),
  };
});
const drawnStrips = computed<readonly LeafStrip[]>(() =>
  flipFaces.value === null ? [] : [...flipFaces.value.front, ...flipFaces.value.back]
);
const opacity = computed(() =>
  direction.value === null ? 1 : turnOpacity(direction.value, progress.value, pagesOnScreen.value)
);
const stripWidthPx = computed(() => `${stripWidth(pageWidth.value, props.strips)}px`);
const pageHeightPx = computed(() => `${pageHeight.value}px`);
const backgroundSize = computed(() => `${pageWidth.value}px ${pageHeight.value}px`);
/** A strip of the leaf; with the spine at the top, its image goes in a reflected child. */
const stripStyle = (strip: LeafStrip) =>
  top.value
    ? {
        width: stripWidthPx.value,
        height: pageHeightPx.value,
        transform: strip.transform,
        zIndex: strip.z,
      }
    : {
        backgroundImage: strip.background ?? undefined,
        backgroundSize: backgroundSize.value,
        backgroundPosition: strip.backgroundPosition,
        width: stripWidthPx.value,
        height: pageHeightPx.value,
        transform: strip.transform,
        zIndex: strip.z,
      };

/*
 * The centring (the original's centering): the cover and the last page, when
 * alone, sit in the middle, and the book slides as it opens and closes. The
 * bounds include how far the back of the leaf went in the last flip (the
 * minX and maxX).
 */
const minX = ref(Number.POSITIVE_INFINITY);
const maxX = ref(Number.NEGATIVE_INFINITY);
/** The drawn offset (the currentCenterOffset), which chases the target. */
const offset = ref(0);
let centering = false;
let centerMeasured = false;

const leftBound = computed(() => {
  if (pagesOnScreen.value === 1) return marginX.value;
  const x = urlAt(leftPosition.value) !== null ? marginX.value : width.value / 2;
  return Math.min(x, minX.value);
});
const rightBound = computed(() => {
  if (pagesOnScreen.value === 1) return width.value - marginX.value;
  const x = urlAt(rightPosition.value) !== null ? width.value - marginX.value : width.value / 2;
  return Math.max(x, maxX.value);
});
const targetOffset = computed(() =>
  Math.round(width.value / 2 - (leftBound.value + rightBound.value) / 2)
);
/** The stage slides along the flip to centre the book; with the spine at the top, reflected. */
const stageStyle = computed(() => {
  const slide = `translateX(${Math.round(offset.value)}px)`;
  return top.value
    ? { transform: `${TRANSPOSE} ${slide}`, transformOrigin: '0 0' }
    : { transform: slide };
});

watch(flipFaces, faces => {
  if (faces === null) return;
  const { min, max } = horizontalExtent(faces.back);
  minX.value = min;
  maxX.value = max;
});

watch(targetOffset, () => {
  // Not measured yet, or no animation (durationMs 0): the book goes straight there.
  if (!centerMeasured || props.durationMs <= 0) {
    offset.value = targetOffset.value;
    return;
  }
  if (centering) return;
  centering = true;
  const step = () =>
    onNextFrame(() => {
      const remaining = targetOffset.value - offset.value;
      if (Math.abs(remaining) < 0.5) {
        offset.value = targetOffset.value;
        centering = false;
        return;
      }
      offset.value += remaining * CENTERING_STEP;
      step();
    });
  step();
});

function onNextFrame(action: () => void): void {
  const id = requestAnimationFrame(() => {
    scheduledFrames.delete(id);
    action();
  });
  scheduledFrames.add(id);
}

/** The original's goToPage: the pair changes at once, and the book, in the centre. */
function jumpTo(position: number): void {
  currentPosition.value = position;
  leftPosition.value = position;
  rightPosition.value = position + 1;
  minX.value = Number.POSITIVE_INFINITY;
  maxX.value = Number.NEGATIVE_INFINITY;
  offset.value = targetOffset.value;
}

/** The original's flipStart: the leaf appears lying on the page that leaves. */
function startFlip(towards: FlipDirection, who: Origin, automatic: boolean): void {
  const id = ++flipId;
  origin = who;
  if (who === 'user') {
    destination = null;
    flipDuration = props.durationMs;
  }
  phase = automatic ? 'completing' : 'dragging';
  const current = currentPosition.value;
  const two = pagesOnScreen.value === 2;
  if (towards === 'backward') {
    frontImage.value = urlAt(two ? leftPosition.value : current - 1);
    backImage.value = two ? urlAt(current - 1) : null;
  } else {
    frontImage.value = urlAt(two ? rightPosition.value : current);
    backImage.value = two ? urlAt(current + 2) : null;
  }
  direction.value = towards;
  progress.value = 0;
  // Two frames later, the leaf already covers the page that leaves: under it
  // appears the one the leaf will uncover.
  onNextFrame(() =>
    onNextFrame(() => {
      if (id !== flipId) return;
      if (phase === 'dragging' || phase === 'completing') {
        if (towards === 'backward') {
          if (two) leftPosition.value = current - 2;
        } else if (two) {
          rightPosition.value = current + 3;
        } else {
          leftPosition.value = current + 1;
        }
      }
      if (automatic) complete(true);
    })
  );
}

/** The original's flipAuto: the leaf goes to the end, and the pair changes. */
function complete(smooth: boolean): void {
  const id = flipId;
  phase = 'completing';
  const start = Date.now();
  const from = progress.value;
  const duration = flipDuration * (1 - from);
  const step = () =>
    onNextFrame(() => {
      if (id !== flipId) return;
      const ratio = duration > 0 ? Math.min(1, from + (Date.now() - start) / duration) : 1;
      progress.value = smooth ? ease(ratio) : ratio;
      if (ratio < 1) {
        step();
        return;
      }
      const spreadStep = pagesOnScreen.value;
      currentPosition.value += direction.value === 'forward' ? spreadStep : -spreadStep;
      const first = firstVisible.value;
      if (origin === 'user' && first !== null) {
        referencePage = first;
        emit('flip', first);
      }
      settle();
    });
  step();
}

/** The original's flipRevert: the leaf goes back, and the pair stays the same. */
function revert(): void {
  const id = flipId;
  phase = 'reverting';
  const start = Date.now();
  const from = progress.value;
  const duration = props.durationMs * from;
  const step = () =>
    onNextFrame(() => {
      if (id !== flipId) return;
      const ratio = duration > 0 ? Math.max(0, from - (from * (Date.now() - start)) / duration) : 0;
      progress.value = ratio;
      if (ratio > 0) {
        step();
        return;
      }
      settle();
    });
  step();
}

/**
 * Puts the open pair underneath. If a page underneath changed, the leaf only
 * goes once that page is drawn.
 */
function settle(): void {
  const before = [leftUrl.value, rightUrl.value];
  leftPosition.value = currentPosition.value;
  rightPosition.value = currentPosition.value + 1;
  const after = [leftUrl.value, rightUrl.value];
  const changed = after.some((url, i) => url !== null && url !== before[i]);
  if (changed) finishWhenImagesLoad();
  else finish();
}

function finishWhenImagesLoad(): void {
  const id = flipId;
  phase = 'finishing';
  // After Vue puts the new pages in the <img> elements.
  nextTick().then(() => {
    if (id !== flipId) return;
    waitingForImages = true;
    checkImages();
  });
}

function checkImages(): void {
  if (!waitingForImages || phase !== 'finishing') return;
  const ready = [leftImage.value, rightImage.value].every(img => !img || img.complete);
  if (ready) finish();
}

function finish(): void {
  flipId++;
  waitingForImages = false;
  direction.value = null;
  progress.value = 0;
  frontImage.value = null;
  backImage.value = null;
  sync();
}

/** The aspect ratio comes from the images, as in the original. */
function onLoad(event: Event): void {
  const img = event.currentTarget;
  if (img instanceof HTMLImageElement && img.naturalWidth > 0 && img.naturalHeight > 0) {
    aspect.value = { width: img.naturalWidth, height: img.naturalHeight };
  }
  checkImages();
}

/**
 * Takes the book to the prop's page: in the same pair, nothing changes; in the
 * adjacent pair, the leaf turns; further away, the leaves pass one by one until
 * there, each in its share of `maxPassageMs` (never slower than `durationMs`).
 * With no duration, or no visible page, the book jumps straight there.
 */
function sync(): void {
  if (direction.value !== null) return;
  if (pending !== null) {
    const page = pending;
    pending = null;
    destination = null;
    const target = spreadPosition(page);
    const current = currentPosition.value;
    if (target === current) return;
    const canFlip =
      props.durationMs > 0 && page >= 0 && page < props.pages.length && firstVisible.value !== null;
    if (!canFlip) {
      jumpTo(target);
      return;
    }
    const leaves = Math.abs(target - current) / pagesOnScreen.value;
    destination = {
      position: target,
      msPerLeaf: Math.min(props.durationMs, props.maxPassageMs / leaves),
    };
  }
  if (destination === null) return;
  const current = currentPosition.value;
  if (destination.position === current) {
    destination = null;
    return;
  }
  flipDuration = destination.msPerLeaf;
  startFlip(destination.position > current ? 'forward' : 'backward', 'prop', true);
}

watch(
  () => props.page,
  next => {
    pending = next;
    referencePage = next;
    sync();
  }
);

// From one to two open (or with the cover switched), the pairs change: the
// flip under way stops, and the book opens on the pair of the reference page.
watch([pagesOnScreen, () => props.cover, () => props.binding], () => {
  flipId++;
  waitingForImages = false;
  direction.value = null;
  progress.value = 0;
  frontImage.value = null;
  backImage.value = null;
  dragStart = null;
  dragging.value = false;
  pending = null;
  destination = null;
  jumpTo(spreadPosition(referencePage));
});

// The adjacent pairs, loaded in advance: the leaf and the pages underneath appear whole.
watch(
  [currentPosition, pagesOnScreen, () => props.pages, () => props.cover],
  () => {
    if (typeof Image === 'undefined') return;
    const n = pagesOnScreen.value;
    const current = currentPosition.value;
    for (let position = current - n; position < current + 2 * n; position++) {
      if (position >= current && position < current + n) continue;
      const url = urlAt(position);
      if (url !== null) new Image().src = url;
    }
  },
  { immediate: true }
);

const hasOpenPage = computed(() => firstVisible.value !== null);
const canGoForward = computed(
  () =>
    direction.value === null &&
    hasOpenPage.value &&
    currentPosition.value < positionCount.value - pagesOnScreen.value
);
const canGoBack = computed(
  () =>
    direction.value === null &&
    hasOpenPage.value &&
    currentPosition.value >= pagesOnScreen.value &&
    !(pagesOnScreen.value === 1 && urlAt(leftPosition.value - 1) === null)
);

function onPointerDown(event: PointerEvent): void {
  // Only the main button (touch and pen are 0 too).
  if (event.button !== 0) return;
  dragStart = { x: event.clientX, y: event.clientY };
  try {
    root.value?.setPointerCapture(event.pointerId);
  } catch {
    // No capture (a pointer that is no longer active): the drag goes on while
    // the pointer is over the book.
  }
}

function onPointerMove(event: PointerEvent): void {
  if (dragStart === null) return;
  const { along, across } = dragInFlipSpace(
    props.binding,
    event.clientX - dragStart.x,
    event.clientY - dragStart.y
  );
  // Across the flip it is page scrolling, not a flip.
  if (Math.abs(across) > Math.abs(along)) return;
  dragging.value = true;
  const towards: FlipDirection = along > 0 ? 'backward' : 'forward';
  const allowed = towards === 'forward' ? canGoForward.value : canGoBack.value;
  if (allowed && Math.abs(along) >= MIN_SWIPE_PX) {
    startFlip(towards, 'user', false);
  }
  // The leaf follows the pointer even without animation: it is direct manipulation.
  if (direction.value === towards && phase === 'dragging') {
    progress.value = Math.min(1, Math.abs(along) / Math.max(1, pageWidth.value));
  }
}

function onPointerUp(): void {
  if (dragStart === null) return;
  dragStart = null;
  dragging.value = false;
  if (direction.value === null || phase !== 'dragging') return;
  if (progress.value > COMPLETE_THRESHOLD) complete(false);
  else revert();
}

/** The original's onResize: measures, and forgets how far the last leaf went. */
function measure(): void {
  if (root.value === undefined) return;
  const size = sizeInFlipSpace(props.binding, {
    width: root.value.clientWidth,
    height: root.value.clientHeight,
  });
  width.value = size.width;
  measuredHeight.value = size.height;
  minX.value = Number.POSITIVE_INFINITY;
  maxX.value = Number.NEGATIVE_INFINITY;
  if (!centerMeasured && width.value > 0) {
    centerMeasured = true;
    offset.value = targetOffset.value;
  }
}

onMounted(() => {
  measure();
  if (typeof ResizeObserver !== 'undefined' && root.value !== undefined) {
    const observer = new ResizeObserver(() => measure());
    observer.observe(root.value);
    stopMeasuring = () => observer.disconnect();
    return;
  }
  window.addEventListener('resize', measure, { passive: true });
  stopMeasuring = () => window.removeEventListener('resize', measure);
});

onBeforeUnmount(() => {
  stopMeasuring?.();
  stopMeasuring = null;
  for (const id of scheduledFrames) cancelAnimationFrame(id);
  scheduledFrames.clear();
  flipId++;
});
</script>

<style scoped lang="scss">
.storytype-flip-book {
  position: relative;
  /* The strips climb in z-index: keep them from going over the rest of the page. */
  isolation: isolate;
  width: 100%;
  cursor: grab;
  /* Vertical scrolling stays with the browser; horizontal turns the page. */
  touch-action: pan-y;
  -webkit-user-select: none;
  user-select: none;

  &--dragging {
    cursor: grabbing;
  }

  /* With the spine at the top, the other way round. */
  &--top {
    touch-action: pan-x;
  }

  /* The light goes over the reflected image of the strip. */
  &--top &__light {
    position: relative;
  }

  /*
   * The stage is two pages wide and slides to centre a lone page: the half
   * with no page then goes past the book, over what is beside it. It takes no
   * pointer, so that half never steals a click or the cursor; the book itself
   * (the root, under the pages) takes the drag.
   */
  &__stage {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  &__page {
    position: absolute;
    top: 0;
    display: block;
    pointer-events: none;
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;
  }

  &__turn {
    pointer-events: none;
  }

  &__strip {
    position: absolute;
    top: 0;
    left: 0;
    background-repeat: no-repeat;
    transform-origin: center left;
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;

    &--plain {
      background-color: #ddd;
    }
  }

  &__strip-image {
    position: absolute;
    top: 0;
    left: 0;
    background-repeat: no-repeat;
  }

  &__light {
    width: 100%;
    height: 100%;
  }
}
</style>
