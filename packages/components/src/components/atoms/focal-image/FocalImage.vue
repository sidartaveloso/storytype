<template>
  <div ref="containerRef" :class="containerClass" :style="containerStyle">
    <slot name="pre"></slot>

    <div
      class="storytype-focal-image__viewport"
      :style="viewportStyle"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <!-- Streaming: the canvas holds the last frame until the next one (no flicker) -->
      <canvas
        v-if="streaming"
        ref="canvasRef"
        :width="canvasSize?.width ?? 0"
        :height="canvasSize?.height ?? 0"
        class="storytype-focal-image__canvas"
        :style="{ visibility: showLoading ? 'hidden' : 'visible' }"
      ></canvas>

      <!-- Static: a native <img>; the focal-point crop becomes CSS size and position -->
      <img
        v-else
        ref="imgRef"
        :src="image"
        :alt="alt"
        :loading="lazy ? 'lazy' : undefined"
        :draggable="false"
        :style="imgStyle"
        @load="onImgLoad"
        @error="onImgError"
      />

      <!-- Debug overlay of the focal point -->
      <svg
        v-if="debugOverlay && canvasSize"
        class="storytype-focal-image__focal-debug"
        :viewBox="`0 0 ${canvasSize.width} ${canvasSize.height}`"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <circle
          :cx="debugOverlay.cx"
          :cy="debugOverlay.cy"
          :r="debugOverlay.r"
          fill="none"
          stroke="#ef4444"
          stroke-width="2"
          stroke-dasharray="5 5"
        />
        <line
          :x1="debugOverlay.cx - 10"
          :y1="debugOverlay.cy"
          :x2="debugOverlay.cx + 10"
          :y2="debugOverlay.cy"
          stroke="#ef4444"
          stroke-width="2"
        />
        <line
          :x1="debugOverlay.cx"
          :y1="debugOverlay.cy - 10"
          :x2="debugOverlay.cx"
          :y2="debugOverlay.cy + 10"
          stroke="#ef4444"
          stroke-width="2"
        />
      </svg>
    </div>

    <!-- Loading state -->
    <template v-if="showLoading">
      <slot name="loading">
        <div class="storytype-focal-image__skeleton" role="status" aria-label="Loading image"></div>
      </slot>
    </template>

    <!-- Error state -->
    <div v-if="hasError" class="storytype-focal-image__error">
      <slot name="error">
        <CircleAlert class="storytype-focal-image__error-icon" :size="32" aria-hidden="true" />
        <span>Error loading image</span>
      </slot>
    </div>

    <slot name="post"></slot>

    <!-- Resize handles: free edges, proportional corners (or Ctrl) -->
    <template v-if="resizable">
      <div
        v-for="edge in RESIZE_EDGES"
        :key="edge"
        class="storytype-focal-image__resize-handle"
        :data-edge="edge"
        @pointerdown="onResizeDown(edge, $event)"
        @pointermove="onResizeMove"
        @pointerup="onResizeUp"
        @pointercancel="onResizeUp"
      ></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { CircleAlert } from '@lucide/vue';
import type { CSSProperties } from 'vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useImageCrop } from '../../../composables/use-image-crop';
import type {
  Dimensions,
  FocalImageEmits,
  FocalImageProps,
  FocalImageSlots,
} from './FocalImage.types';
import { focalPointToPixels, SMOOTH_TRANSITION_MS } from './FocalImage.types';

const props = withDefaults(defineProps<FocalImageProps>(), {
  alt: '',
  width: '100%',
  height: 'auto',
  fit: 'contain',
  focalPoint: undefined,
  streaming: false,
  lazy: false,
  pannable: false,
  resizable: false,
  smoothTransition: false,
  minimalLoadingDisplayEffect: 200,
  disableLoadingEffect: false,
  drawFocalPoint: false,
});

const emit = defineEmits<FocalImageEmits>();

defineSlots<FocalImageSlots>();

// ─── Canvas dimensions: declared wins over measured ─────────────────────────

function toDeclaredPixels(value: string | number): number | null {
  if (typeof value === 'number') return value;
  if (value.endsWith('px')) {
    const n = parseFloat(value);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

const declaredWidth = computed(() => toDeclaredPixels(props.width));
const declaredHeight = computed(() => toDeclaredPixels(props.height));

/*
  useTemplateRef (and not ref()) on purpose: the Storybook pipeline makes the
  template lose the binding metadata of the script-setup, and refs held in a
  variable are left orphaned.
*/
const containerRef = useTemplateRef<HTMLElement>('containerRef');
const imgRef = useTemplateRef<HTMLImageElement>('imgRef');
const measuredDimensions = ref<Dimensions | null>(null);

/**
 * It only measures when the size in px is needed (crop pipeline/canvas) and was
 * not declared — or when the user can resize (resizable). Declared wins over
 * measured: with numeric width/height there is no observer at all.
 */
const needsMeasuring = computed(
  () =>
    props.resizable ||
    ((props.focalPoint !== undefined || props.streaming) &&
      (declaredWidth.value === null || declaredHeight.value === null))
);

let resizeObserver: ResizeObserver | null = null;

const canvasSize = computed(() => {
  // With resizable the user is in charge: measured wins over declared (which
  // becomes only the initial size). Without resizable, declared wins over measured.
  const width = props.resizable
    ? (measuredDimensions.value?.width ?? declaredWidth.value ?? null)
    : (declaredWidth.value ?? measuredDimensions.value?.width ?? null);
  const height = props.resizable
    ? (measuredDimensions.value?.height ?? declaredHeight.value ?? null)
    : (declaredHeight.value ?? measuredDimensions.value?.height ?? null);
  return width && height ? { width, height } : null;
});

// ─── Loading state ───────────────────────────────────────────────────────────

const isLoading = ref(!props.disableLoadingEffect && !!props.image);
const hasError = ref(false);
const loadStart = ref(Date.now());

const showLoading = computed(
  () => !props.disableLoadingEffect && isLoading.value && !hasError.value
);

function finishLoad() {
  isLoading.value = false;
  emit('load');
}

function scheduleFinish() {
  const remaining = props.disableLoadingEffect
    ? 0
    : Math.max(0, props.minimalLoadingDisplayEffect - (Date.now() - loadStart.value));
  if (remaining <= 0) finishLoad();
  else setTimeout(finishLoad, remaining);
}

// ─── Focal-point pipeline (the unit boundary in one place) ──────────────────

const naturalDimensions = ref<Dimensions | null>(null);

const convertedFocalPoint = computed(() => {
  if (!props.focalPoint || !naturalDimensions.value) return null;
  return focalPointToPixels(props.focalPoint, naturalDimensions.value);
});

const processing = useImageCrop({
  image: computed(() =>
    naturalDimensions.value
      ? {
          x: 0,
          y: 0,
          width: naturalDimensions.value.width,
          height: naturalDimensions.value.height,
        }
      : undefined
  ),
  focalPoint: computed(() => convertedFocalPoint.value?.focalPointPx),
  padding: computed(() => convertedFocalPoint.value?.paddingPx),
  canvas: computed(() => canvasSize.value ?? undefined),
  fit: computed(() => props.fit),
  viewportSource: computed(() => props.focalPoint?.viewportSource),
  background: computed(() =>
    props.focalPoint?.viewportSource === 'intended' ? props.focalPoint.background : undefined
  ),
});

const result = computed(() => (props.focalPoint ? processing.result : null));

// ─── Pan and resize state (read by the styles below) ────────────────────────

const dragging = ref(false);

/** Reactive (unlike `resizeState`): it suspends the camera transition */
const resizing = ref(false);

// ─── Styles ──────────────────────────────────────────────────────────────────

const containerClass = computed(() => {
  const classes = ['storytype-focal-image'];
  if (isLoading.value) classes.push('storytype-focal-image--loading');
  if (props.focalPoint) classes.push('storytype-focal-image--has-focal-point');
  return classes;
});

const containerStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {
    width: typeof props.width === 'number' ? `${props.width}px` : props.width,
    height: typeof props.height === 'number' ? `${props.height}px` : props.height,
  };
  // With resizable the user can grow it without limit — no maxWidth clamp
  // (limits, if wanted, come from the CSS of the parent).
  if (!props.resizable) style.maxWidth = '100%';
  return style;
});

const viewportStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = { width: '100%' };
  style.height =
    (props.focalPoint || props.streaming) && declaredHeight.value === null && canvasSize.value
      ? `${canvasSize.value.height}px`
      : '100%';
  if (result.value && result.value.viewportSource === 'intended') {
    style.backgroundColor = result.value.background;
  }
  if (props.pannable) {
    style.cursor = dragging.value ? 'grabbing' : 'grab';
    style.touchAction = 'none';
  }
  return style;
});

/**
 * Camera transition: the effective duration in ms, or null when it is off.
 * Suspended while a pan/resize is under way — the drag has to be 1:1.
 */
const transitionDuration = computed<number | null>(() => {
  if (props.smoothTransition === false) return null;
  if (dragging.value || resizing.value) return null;
  return props.smoothTransition === true ? SMOOTH_TRANSITION_MS : props.smoothTransition;
});

const imgStyle = computed<CSSProperties>(() => {
  const visibility = showLoading.value ? ('hidden' as const) : ('visible' as const);
  const r = result.value;
  if (!r || !naturalDimensions.value) {
    return {
      objectFit: props.fit,
      width: '100%',
      height: declaredHeight.value !== null || props.height === '100%' ? '100%' : 'auto',
      maxWidth: '100%',
      display: 'block',
      visibility,
    };
  }
  const t = r.renderTransform;
  const c = r.cropRegion;
  const style: CSSProperties = {
    position: 'absolute' as const,
    width: `${naturalDimensions.value.width * t.scaleX}px`,
    height: `${naturalDimensions.value.height * t.scaleY}px`,
    left: `${t.offsetX - c.x * t.scaleX}px`,
    top: `${t.offsetY - c.y * t.scaleY}px`,
    maxWidth: 'none',
    visibility,
  };
  // Only CSS over the SAME style derived from the crop pipeline — no animation
  // state running beside it (the window "travels" from one framing to the next).
  const ms = transitionDuration.value;
  if (ms !== null) {
    style.transition = `width ${ms}ms ease, height ${ms}ms ease, left ${ms}ms ease, top ${ms}ms ease`;
  }
  return style;
});

const debugOverlay = computed(() => {
  const r = result.value;
  const fp = convertedFocalPoint.value;
  if (!props.drawFocalPoint || !r || !fp || !canvasSize.value) return null;
  const t = r.renderTransform;
  const c = r.cropRegion;
  return {
    cx: t.offsetX + (fp.focalPointPx.x - c.x) * t.scaleX,
    cy: t.offsetY + (fp.focalPointPx.y - c.y) * t.scaleY,
    r: (fp.focalPointPx.radius ?? 0) * t.scaleX,
  };
});

// ─── Pan: dragging edits the focal point (v-model:focal-point) ──────────────

let lastPoint: { x: number; y: number } | null = null;

/** The screen→image scale in force: from the crop pipeline, or the cover fallback with no focal point */
function currentScale(): { x: number; y: number } | null {
  const r = result.value;
  if (r) return { x: r.renderTransform.scaleX, y: r.renderTransform.scaleY };
  if (props.fit !== 'cover' || !naturalDimensions.value || !canvasSize.value) return null;
  const scale = Math.max(
    canvasSize.value.width / naturalDimensions.value.width,
    canvasSize.value.height / naturalDimensions.value.height
  );
  return { x: scale, y: scale };
}

function onPointerDown(event: PointerEvent) {
  if (!props.pannable) return;
  dragging.value = true;
  lastPoint = { x: event.clientX, y: event.clientY };
  capturePointer(event);
}

/*
  The capture is best-effort: `setPointerCapture` throws `NotFoundError` when
  there is no active pointer with that id — the case of a synthetic
  `PointerEvent` (stories, tests, automation). Without it the drag still works
  through the pointermove/pointerup listeners; what must not happen is the
  error escaping the handler and surfacing as unhandled.
*/
function capturePointer(event: PointerEvent) {
  try {
    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  } catch {
    // goes on without the capture
  }
}

function onPointerMove(event: PointerEvent) {
  if (!props.pannable || !dragging.value || !lastPoint || !naturalDimensions.value) return;
  const scale = currentScale();
  if (!scale) return;

  const dx = event.clientX - lastPoint.x;
  const dy = event.clientY - lastPoint.y;
  lastPoint = { x: event.clientX, y: event.clientY };

  // "Grab" semantics: dragging the content to the right reveals what is on the
  // left — the focal point moves against the pointer.
  const current = props.focalPoint ?? { x: 0.5, y: 0.5 };
  emit('update:focalPoint', {
    ...current,
    x: Math.min(1, Math.max(0, current.x - dx / scale.x / naturalDimensions.value.width)),
    y: Math.min(1, Math.max(0, current.y - dy / scale.y / naturalDimensions.value.height)),
  });
}

function onPointerUp() {
  dragging.value = false;
  lastPoint = null;
}

// ─── Resize by handles: free edges, proportional corners (or Ctrl) ──────────

const RESIZE_EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;
type ResizeEdge = (typeof RESIZE_EDGES)[number];

const MIN_RESIZE = 48;

interface ResizeState {
  edge: ResizeEdge;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  startLeft: number;
  startTop: number;
  absolute: boolean;
  ratio: number;
}

let resizeState: ResizeState | null = null;

function onResizeDown(edge: ResizeEdge, event: PointerEvent) {
  const el = containerRef.value;
  if (!el) return;
  const cs = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const startW = rect.width || parseFloat(cs.width) || 0;
  const startH = rect.height || parseFloat(cs.height) || 0;
  resizeState = {
    edge,
    startX: event.clientX,
    startY: event.clientY,
    startW,
    startH,
    startLeft: parseFloat(cs.left) || 0,
    startTop: parseFloat(cs.top) || 0,
    absolute: cs.position === 'absolute',
    ratio: startH > 0 ? startW / startH : 1,
  };
  resizing.value = true;
  capturePointer(event);
  event.stopPropagation(); // does not start the pan
  event.preventDefault();
}

function onResizeMove(event: PointerEvent) {
  const s = resizeState;
  const el = containerRef.value;
  if (!s || !el) return;

  const dx = event.clientX - s.startX;
  const dy = event.clientY - s.startY;
  let width = s.startW;
  let height = s.startH;
  if (s.edge.includes('e')) width = s.startW + dx;
  if (s.edge.includes('w')) width = s.startW - dx;
  if (s.edge.includes('s')) height = s.startH + dy;
  if (s.edge.includes('n')) height = s.startH - dy;

  // Corners are always proportional; Ctrl makes any edge proportional
  if (s.edge.length === 2 || event.ctrlKey) {
    if (s.edge === 'n' || s.edge === 's') {
      width = height * s.ratio;
    } else if (s.edge === 'e' || s.edge === 'w') {
      height = width / s.ratio;
    } else if (Math.abs(width - s.startW) >= Math.abs(height - s.startH) * s.ratio) {
      height = width / s.ratio;
    } else {
      width = height * s.ratio;
    }
  }

  width = Math.max(MIN_RESIZE, width);
  height = Math.max(MIN_RESIZE, height);

  el.style.width = `${width}px`;
  el.style.height = `${height}px`;

  // With position absolute, north/west grow "upwards/leftwards": the size
  // changes and the position compensates, as in a design tool.
  if (s.absolute) {
    if (s.edge.includes('w')) el.style.left = `${s.startLeft + (s.startW - width)}px`;
    if (s.edge.includes('n')) el.style.top = `${s.startTop + (s.startH - height)}px`;
  }
}

function onResizeUp() {
  resizeState = null;
  resizing.value = false;
}

// ─── Static path: events of the <img> ───────────────────────────────────────

/** Swaps the ref only when the values change — a stable identity keeps watchers from firing again */
function updateNaturalDimensions(width: number, height: number) {
  if (naturalDimensions.value?.width !== width || naturalDimensions.value?.height !== height) {
    naturalDimensions.value = { width, height };
  }
}

function onImgLoad(event: Event) {
  const img = event.target as HTMLImageElement;
  updateNaturalDimensions(img.naturalWidth, img.naturalHeight);
  scheduleFinish();
}

/**
 * An <img> served from the browser cache arrives already `complete` and NEVER
 * fires `load` — the Vue listener is attached after the element exists. Without
 * adopting those dimensions on mount (and at every change of `image`),
 * `naturalDimensions` would stay null for good: no converted focal point, a
 * crop pipeline with no input, and the focal-point crop would never happen.
 */
function adoptAlreadyLoadedImage() {
  const img = imgRef.value;
  if (!img?.complete || !img.naturalWidth || !img.naturalHeight) return;
  updateNaturalDimensions(img.naturalWidth, img.naturalHeight);
  scheduleFinish();
}

function onImgError(error: Event) {
  isLoading.value = false;
  hasError.value = true;
  emit('error', error);
}

// ─── Streaming path: canvas ──────────────────────────────────────────────────

const canvasRef = ref<HTMLCanvasElement | null>(null);

function manualFit(image: Dimensions, target: Dimensions) {
  const imageAspect = image.width / image.height;
  const targetAspect = target.width / target.height;

  let dw = target.width;
  let dh = target.height;

  if (props.fit === 'fill') {
    // intended distortion: uses the whole target
  } else if (props.fit === 'none') {
    dw = image.width;
    dh = image.height;
  } else {
    const contain = props.fit === 'contain' || props.fit === 'scale-down';
    const imageIsWider = imageAspect > targetAspect;
    if (contain === imageIsWider) {
      dw = target.width;
      dh = target.width / imageAspect;
    } else {
      dh = target.height;
      dw = target.height * imageAspect;
    }
    if (props.fit === 'scale-down' && (dw > image.width || dh > image.height)) {
      dw = image.width;
      dh = image.height;
    }
  }

  return { dx: (target.width - dw) / 2, dy: (target.height - dh) / 2, dw, dh };
}

function renderFrame(src: string) {
  const canvas = canvasRef.value;
  if (!canvas || !src) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();

  img.onload = () => {
    // Stale frame: the prop already points to another image
    if (src !== props.image) return;

    updateNaturalDimensions(img.naturalWidth, img.naturalHeight);
    const target = canvasSize.value;
    if (!target) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const r = result.value;
    if (r) {
      if (r.viewportSource === 'intended' && r.background !== 'transparent') {
        ctx.fillStyle = r.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      const t = r.renderTransform;
      const c = r.cropRegion;
      ctx.drawImage(
        img as unknown as CanvasImageSource,
        c.x,
        c.y,
        c.width,
        c.height,
        t.offsetX,
        t.offsetY,
        c.width * t.scaleX,
        c.height * t.scaleY
      );
    } else {
      const d = manualFit({ width: img.naturalWidth, height: img.naturalHeight }, target);
      ctx.drawImage(img as unknown as CanvasImageSource, d.dx, d.dy, d.dw, d.dh);
    }

    hasError.value = false;
    scheduleFinish();
  };

  img.onerror = error => {
    isLoading.value = false;
    hasError.value = true;
    emit('error', typeof error === 'string' ? new Event('error') : (error as Event));
  };

  img.src = src;
}

// ─── Reaction to prop changes ────────────────────────────────────────────────

watch(
  () => props.image,
  () => {
    hasError.value = false;
    if (props.streaming) {
      // Between frames the last one stays visible — it never goes back to the skeleton
      renderFrame(props.image);
      return;
    }
    naturalDimensions.value = null;
    loadStart.value = Date.now();
    isLoading.value = !props.disableLoadingEffect;
    void nextTick(adoptAlreadyLoadedImage);
  }
);

// Processes the streaming frame again when the geometry changes
watch([canvasSize, () => props.fit, convertedFocalPoint], () => {
  if (props.streaming && props.image && !isLoading.value) renderFrame(props.image);
});

// ─── Lifecycle ───────────────────────────────────────────────────────────────

function connectObserver(target: HTMLElement) {
  // Where there is no layout to observe (a server, a test DOM), the image shows whole.
  if (resizeObserver || typeof ResizeObserver === 'undefined') return;
  resizeObserver = new ResizeObserver(entries => {
    const rect = entries[0]?.contentRect;
    if (!rect?.width || !rect.height) return;
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (measuredDimensions.value?.width !== width || measuredDimensions.value?.height !== height) {
      measuredDimensions.value = { width, height };
    }
  });
  resizeObserver.observe(target);
}

function disconnectObserver() {
  resizeObserver?.disconnect();
  resizeObserver = null;
}

/*
  The observation is a watcher over [element ref, needsMeasuring] — never done
  in onMounted. Two reasons, both from real bugs:

  1. `needsMeasuring` is REACTIVE. An image may mount WITHOUT a focal point and
     be given one later (a gallery cell that starts as the plain original and
     then shares the zoom of its neighbours); evaluated once in onMounted, the
     observer was never created, `canvasSize` stayed null for good, the crop
     pipeline did not run and the <img> never became a crop (it stayed
     `position: static`, and `parseFloat(left)` = NaN).
  2. The Storybook renderer mounts the component again for the play function,
     and a registration made by a hook lost the element — which is why the
     watcher is immediate/post over the ref itself.

  Declared still wins over measured: with numeric width/height
  `needsMeasuring` is false and no observer is created.
*/
watch(
  [containerRef, needsMeasuring],
  ([el, needed], previous) => {
    const previousEl = previous?.[0];
    if (previousEl && previousEl !== el) disconnectObserver();
    if (el && needed) connectObserver(el);
    else if (!needed) disconnectObserver();
  },
  { immediate: true, flush: 'post' }
);

onMounted(() => {
  if (props.streaming && props.image) renderFrame(props.image);
  else adoptAlreadyLoadedImage();
});

onBeforeUnmount(disconnectObserver);
</script>

<style scoped>
.storytype-focal-image {
  position: relative;
  overflow: hidden;
  max-width: 100%;
}

.storytype-focal-image__viewport {
  position: relative;
  overflow: hidden;
}

.storytype-focal-image__canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.storytype-focal-image__focal-debug {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.storytype-focal-image__skeleton {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  overflow: hidden;
  background: var(--storytype-focal-image-skeleton-color, rgba(0, 0, 0, 0.12));
}

.storytype-focal-image__skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(
    90deg,
    transparent,
    var(--storytype-focal-image-skeleton-shine, rgba(255, 255, 255, 0.5)),
    transparent
  );
  animation: storytype-focal-image-skeleton-wave 1.5s linear 0.5s infinite;
}

@keyframes storytype-focal-image-skeleton-wave {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .storytype-focal-image__skeleton::after {
    animation: none;
  }
}

.storytype-focal-image__resize-handle {
  position: absolute;
  z-index: 20;
  touch-action: none;
}

.storytype-focal-image__resize-handle[data-edge='n'],
.storytype-focal-image__resize-handle[data-edge='s'] {
  left: 12px;
  right: 12px;
  height: 8px;
  cursor: ns-resize;
}

.storytype-focal-image__resize-handle[data-edge='e'],
.storytype-focal-image__resize-handle[data-edge='w'] {
  top: 12px;
  bottom: 12px;
  width: 8px;
  cursor: ew-resize;
}

.storytype-focal-image__resize-handle[data-edge='n'] {
  top: 0;
}
.storytype-focal-image__resize-handle[data-edge='s'] {
  bottom: 0;
}
.storytype-focal-image__resize-handle[data-edge='e'] {
  right: 0;
}
.storytype-focal-image__resize-handle[data-edge='w'] {
  left: 0;
}

.storytype-focal-image__resize-handle[data-edge='ne'],
.storytype-focal-image__resize-handle[data-edge='nw'],
.storytype-focal-image__resize-handle[data-edge='se'],
.storytype-focal-image__resize-handle[data-edge='sw'] {
  width: 14px;
  height: 14px;
}

.storytype-focal-image__resize-handle[data-edge='ne'] {
  top: 0;
  right: 0;
  cursor: nesw-resize;
}
.storytype-focal-image__resize-handle[data-edge='nw'] {
  top: 0;
  left: 0;
  cursor: nwse-resize;
}
.storytype-focal-image__resize-handle[data-edge='se'] {
  bottom: 0;
  right: 0;
  cursor: nwse-resize;
}
.storytype-focal-image__resize-handle[data-edge='sw'] {
  bottom: 0;
  left: 0;
  cursor: nesw-resize;
}

/* A discreet affordance: the corner handles show when the container is hovered */
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='ne'],
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='nw'],
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='se'],
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='sw'] {
  border: 2px solid var(--storytype-focal-image-handle-color, rgba(148, 163, 184, 0.9));
  border-radius: 2px;
}

.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='ne'] {
  border-left: none;
  border-bottom: none;
}
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='nw'] {
  border-right: none;
  border-bottom: none;
}
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='se'] {
  border-left: none;
  border-top: none;
}
.storytype-focal-image:hover .storytype-focal-image__resize-handle[data-edge='sw'] {
  border-right: none;
  border-top: none;
}

.storytype-focal-image__error {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--storytype-focal-image-error-text, #1d1d1d);
  background-color: var(--storytype-focal-image-error-background, #f5f5f5);
}

.storytype-focal-image__error-icon {
  color: var(--storytype-focal-image-error-color, #c10015);
}
</style>
