<!-- ImageVariantsViewer.vue -->
<template>
  <div
    ref="rootRef"
    class="storytype-image-variants-viewer"
    :class="rootClasses"
    :style="{ height: rootHeight }"
    @pointermove="onPointerMove"
    @pointerenter="pointerOver = true"
    @pointerleave="pointerOver = false"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <!--
      A single chrome: in the immersive layout (and in full screen, which
      reuses the SAME chrome — with no duplicate) the header and the footer
      become an auto-hide overlay.
    -->
    <header
      class="storytype-image-variants-viewer__header"
      :class="overlayClasses"
      @pointerenter="onOverlayEnter"
      @pointerleave="onOverlayLeave"
    >
      <div v-if="hasHeading" class="storytype-image-variants-viewer__titles">
        <h3 v-if="title" class="storytype-image-variants-viewer__title">{{ title }}</h3>
        <span v-if="multi" class="storytype-image-variants-viewer__counter">{{ counterText }}</span>
        <span v-if="currentLabel" class="storytype-image-variants-viewer__label">
          {{ currentLabel }}
        </span>
        <span
          v-for="(tag, i) in tags"
          :key="`${i}-${tag}`"
          class="storytype-image-variants-viewer__tag"
        >
          {{ tag }}
        </span>
      </div>
      <div class="storytype-image-variants-viewer__actions">
        <span class="storytype-image-variants-viewer__zoom-level">{{ zoom }}%</span>
        <button
          type="button"
          class="storytype-image-variants-viewer__restore"
          :title="text.restoreTitle"
          :aria-label="text.restore"
          @click="restore"
        >
          <span aria-hidden="true">↺</span>
        </button>
        <button
          type="button"
          class="storytype-image-variants-viewer__copy"
          :class="{
            'storytype-image-variants-viewer__copy--copied': copyState === 'copied',
            'storytype-image-variants-viewer__copy--error': copyState === 'error',
          }"
          :disabled="copyState === 'copying' || !currentSrc"
          :title="copyLabel"
          :aria-label="copyLabel"
          @click="copyImage"
        >
          <span aria-hidden="true">{{ copyState === 'copied' ? '✓' : '⧉' }}</span>
        </button>
        <!--
          A screen reader notices neither the change of glyph nor the
          animation, so the outcome also goes through a live region.
        -->
        <span class="storytype-image-variants-viewer__copy-status" role="status" aria-live="polite">
          {{ copyAnnouncement }}
        </span>
        <button
          type="button"
          class="storytype-image-variants-viewer__fullscreen"
          :aria-pressed="fullscreen"
          :title="text.fullscreen"
          :aria-label="text.fullscreen"
          @click="toggleFullscreen"
        >
          <span aria-hidden="true">⛶</span>
        </button>
        <!-- biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own box and legend; this is a row of buttons with a name. -->
        <div
          class="storytype-image-variants-viewer__layout-picker"
          role="group"
          :aria-label="text.layoutGroup"
        >
          <button
            v-for="option in layoutOptions"
            :key="option"
            type="button"
            class="storytype-image-variants-viewer__layout"
            :class="{
              'storytype-image-variants-viewer__layout--selected': currentLayout === option,
            }"
            :data-layout="option"
            :aria-pressed="currentLayout === option"
            :aria-label="`${text.layoutPrefix} ${text.layouts[option]}`"
            :title="text.layouts[option]"
            @click="selectLayout(option)"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <rect
                v-for="(r, i) in LAYOUT_ICONS[option]"
                :key="i"
                :x="r.x"
                :y="r.y"
                :width="r.w"
                :height="r.h"
                rx="1"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <div
      ref="bodyRef"
      class="storytype-image-variants-viewer__body"
      :style="{ height: bodyHeight }"
    >
      <template v-if="currentLayout !== 'gallery'">
        <!--
          Filters are a CSS `filter` on this wrapper — non-destructive, no
          pixel processed again. The atom always renders the SAME src.
        -->
        <!-- biome-ignore lint/a11y/useKeyWithClickEvents: the click only arms the zoom by the mouse wheel, a gesture the keyboard does not have. -->
        <div
          ref="areaRef"
          class="storytype-image-variants-viewer__area"
          :class="{
            'storytype-image-variants-viewer__area--direct-scroll': directScroll || fullscreen,
          }"
          :style="{ filter: filterCss, aspectRatio: areaAspectRatio }"
          @click="directScroll = true"
          @dblclick="toggleDoubleClickZoom"
          @wheel="onWheel"
          @pointerdown="onAreaPointerDown"
          @pointerup="onAreaPointerUp"
          @pointercancel="onAreaPointerCancel"
        >
          <!--
            One layer per picture shown: the one that leaves runs the leave of
            the Transition while the one that enters stays hidden until the
            atom says it loaded — a crossfade with no skeleton in between.
          -->
          <Transition name="storytype-image-variants-viewer-layer">
            <div
              v-if="shownSrc"
              :key="shownSrc"
              class="storytype-image-variants-viewer__layer"
              :class="{ 'storytype-image-variants-viewer__layer--hidden': !layerReady }"
              :data-src="shownSrc"
            >
              <FocalImage
                :image="shownSrc"
                :alt="mainAlt"
                :width="areaPx?.width ?? '100%'"
                :height="areaPx?.height ?? '100%'"
                :fit="mainFit"
                :focal-point="atomFocalPoint"
                :pannable="zoom > ZOOM_MIN"
                :smooth-transition="immersiveChrome"
                :minimal-loading-display-effect="0"
                @load="onMainLoad"
                @error="onMainError"
                @update:focal-point="onPan"
              />
            </div>
            <p v-else class="storytype-image-variants-viewer__state">{{ stateText }}</p>
          </Transition>
        </div>
      </template>

      <!--
        Gallery: every variant, large, the SAME src. Each cell with its own
        zoom/pan — or, opt-in, a single { focal, zoom } state: moving one cell
        moves all of them.
      -->
      <p
        v-else-if="!shownSrc"
        class="storytype-image-variants-viewer__state storytype-image-variants-viewer__state--block"
      >
        {{ stateText }}
      </p>

      <!-- biome-ignore lint/a11y/useKeyWithClickEvents: the click only arms the zoom by the mouse wheel, a gesture the keyboard does not have. -->
      <div
        v-else
        class="storytype-image-variants-viewer__gallery"
        :style="{ filter: filterCss, ...galleryGrid }"
        @click="directScroll = true"
      >
        <figure
          v-for="v in variantList"
          :key="v.id"
          class="storytype-image-variants-viewer__cell"
          :data-cell="v.id"
          @dblclick="onCellDoubleClick(v)"
          @wheel="onCellWheel(v, $event)"
        >
          <span
            class="storytype-image-variants-viewer__cell-image"
            :style="{ filter: cssOfFilter(v.filter) }"
          >
            <FocalImage
              :image="shownSrc"
              :alt="`${text.variantPrefix} ${labelOfVariant(v)}`"
              width="100%"
              height="100%"
              :fit="cellFit(v)"
              :focal-point="cellFocalPoint(v)"
              :pannable="cellPannable(v)"
              :minimal-loading-display-effect="0"
              @update:focal-point="onCellPan(v, $event)"
            />
          </span>
          <figcaption class="storytype-image-variants-viewer__cell-label">
            {{ labelOfVariant(v) }}
          </figcaption>
        </figure>
      </div>

      <!--
        Strips: the same molecule twice — the one of the images over the
        bottom of the picture, the one of the variants right below. In the
        immersive layout the chrome is only the image: navigation goes through
        the side arrows.
      -->
      <div v-if="stripsVisible" class="storytype-image-variants-viewer__strips">
        <ThumbnailStrip
          v-if="multi"
          class="storytype-image-variants-viewer__strip storytype-image-variants-viewer__strip--images"
          :model-value="currentIndex"
          :items="imageItems"
          :label="text.imagesStrip"
          :aria-label="text.imagesStrip"
          :show-labels="hasCaptions"
          :format-counter="text.counter"
          :orientation="stripOrientation"
          :appearance="stripAppearance"
          :previous-text="text.previousImage"
          :next-text="text.nextImage"
          :thumbnail-width="thumbnailWidth"
          :thumbnail-height="thumbnailHeight"
          :reorderable="canReorder"
          :reorder-hint="text.reorderHint"
          @update:model-value="selectImage"
          @reorder="reorderByIndices"
        >
          <template #thumbnail="{ index: i }">
            <FocalImage
              v-if="thumbnailSrc(i)"
              :image="thumbnailSrc(i) ?? ''"
              :alt="`${text.imagePrefix} ${i + 1}`"
              width="100%"
              height="100%"
              fit="cover"
              :focal-point="thumbnailFocalPoint(i)"
              :minimal-loading-display-effect="0"
            />
            <span
              v-else
              class="storytype-image-variants-viewer__thumbnail-state"
              aria-hidden="true"
            >
              …
            </span>
          </template>
        </ThumbnailStrip>

        <ThumbnailStrip
          v-if="variantsStripVisible"
          class="storytype-image-variants-viewer__strip storytype-image-variants-viewer__strip--variants"
          :model-value="variantIndex"
          :items="variantItems"
          :label="text.variantsStrip"
          :aria-label="text.variantsStrip"
          show-labels
          :counter="false"
          :orientation="stripOrientation"
          :appearance="stripAppearance"
          :previous-text="text.previousVariant"
          :next-text="text.nextVariant"
          :thumbnail-width="thumbnailWidth"
          :thumbnail-height="thumbnailHeight"
          @update:model-value="selectVariantByIndex"
        >
          <template #thumbnail="{ item, index: i }">
            <span
              class="storytype-image-variants-viewer__thumbnail-image"
              :style="{ filter: cssOfFilter(variantList[i]?.filter) }"
            >
              <FocalImage
                v-if="shownSrc"
                :image="shownSrc"
                :alt="item.alt"
                width="100%"
                height="100%"
                :fit="presetOf(item.id).fit"
                :focal-point="presetOf(item.id).focalPoint"
                :minimal-loading-display-effect="0"
              />
            </span>
          </template>
        </ThumbnailStrip>
      </div>
    </div>

    <!--
      Side navigation of the immersive layout/full screen: arrows laid over
      the edges. The variants are presets of the SAME src, so the change is
      the crop travelling over the same picture — never a carousel of
      separate slides. They are part of the auto-hide overlay.
    -->
    <template v-if="arrowsVisible">
      <button
        type="button"
        class="storytype-image-variants-viewer__arrow storytype-image-variants-viewer__arrow--previous"
        :class="immersiveControlClasses"
        :aria-label="multi ? text.previousImage : text.previousVariant"
        @click="navigate(-1)"
        @pointerenter="onOverlayEnter"
        @pointerleave="onOverlayLeave"
      >
        ‹
      </button>
      <button
        type="button"
        class="storytype-image-variants-viewer__arrow storytype-image-variants-viewer__arrow--next"
        :class="immersiveControlClasses"
        :aria-label="multi ? text.nextImage : text.nextVariant"
        @click="navigate(1)"
        @pointerenter="onOverlayEnter"
        @pointerleave="onOverlayLeave"
      >
        ›
      </button>
    </template>

    <!-- Short-lived label of the change ("Detail · 3/4") — it goes away with the auto-hide -->
    <div
      v-if="arrowsVisible && ephemeralLabel"
      class="storytype-image-variants-viewer__ephemeral-label"
    >
      {{ ephemeralLabel }}
    </div>

    <footer
      class="storytype-image-variants-viewer__filters"
      :class="overlayClasses"
      @pointerenter="onOverlayEnter"
      @pointerleave="onOverlayLeave"
    >
      <button
        v-for="f in IMAGE_FILTERS"
        :key="f"
        type="button"
        class="storytype-image-variants-viewer__filter"
        :class="{ 'storytype-image-variants-viewer__filter--selected': filter === f }"
        :data-filter="f"
        :aria-pressed="filter === f"
        :aria-label="text.filters[f]"
        @click="selectFilter(f)"
      >
        {{ text.filters[f] }}
      </button>
      <span class="storytype-image-variants-viewer__preserved">{{ text.imagePreserved }}</span>
    </footer>

    <ImageEditBar
      v-if="editingActive"
      class="storytype-image-variants-viewer__editing"
      :multiple="multiple"
      :has-image="Boolean(currentImage)"
      :permissions="permissions"
      :accept="accept"
      :can-move-before="canReorder && currentIndex > 0"
      :can-move-after="canReorder && currentIndex < images.length - 1"
      :labels="text.editing"
      @upload-files="(files, origin) => emit('upload-files', files, origin)"
      @choose-existing="emit('choose-existing')"
      @remove="removeCurrent"
      @move="step => reorderByIndices(currentIndex, currentIndex + step)"
    />

    <div v-if="dropping" class="storytype-image-variants-viewer__drop" aria-hidden="true">
      <span>{{ text.editing.dropToUpload }}</span>
    </div>

    <!-- Definition of the sharpen filter (feConvolveMatrix) — CSS, never a canvas -->
    <svg class="storytype-image-variants-viewer__defs" aria-hidden="true" width="0" height="0">
      <filter :id="sharpenId">
        <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 5 -1 0 -1 0" preserveAlpha="true" />
      </filter>
    </svg>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { copyImageAsPng } from '../../../utils/copy-image';
import { processImage } from '../../../utils/image-crop';
import type { Dimensions, Fit, FocalPoint } from '../../atoms/focal-image/FocalImage.types';
import { FOCAL_POINT_DEFAULTS, focalPointToPixels } from '../../atoms/focal-image/FocalImage.types';
import FocalImage from '../../atoms/focal-image/FocalImage.vue';
import type { FileOrigin } from '../../molecules/image-edit-bar/ImageEditBar.types';
import {
  filterAcceptedFiles,
  mergeEditPermissions,
} from '../../molecules/image-edit-bar/ImageEditBar.types';
import ImageEditBar from '../../molecules/image-edit-bar/ImageEditBar.vue';
import type { ThumbnailStripItem } from '../../molecules/thumbnail-strip/ThumbnailStrip.types';
import ThumbnailStrip from '../../molecules/thumbnail-strip/ThumbnailStrip.vue';
import type {
  ImageFilter,
  ImageVariant,
  ImageVariantsViewerEmits,
  ImageVariantsViewerProps,
  ViewerImage,
  ViewerLayout,
} from './ImageVariantsViewer.types';
import {
  COMPACT_WIDTH,
  CONTEXT_PADDING,
  COPIED_DURATION_MS,
  clampZoom,
  DEFAULT_VARIANTS,
  IMAGE_FILTERS,
  LAYOUT_OPTIONS,
  mergeLabels,
  NO_VARIANTS,
  OVERLAY_AUTO_HIDE_MS,
  radiusToZoom,
  SWAP_MAX_WAIT_MS,
  SWIPE_MIN_PX,
  ZOOM_MIN,
  ZOOM_STEP,
  zoomToRadius,
} from './ImageVariantsViewer.types';

const props = withDefaults(defineProps<ImageVariantsViewerProps>(), {
  index: 0,
  label: undefined,
  tags: undefined,
  title: undefined,
  layout: 'focus',
  variants: undefined,
  variant: undefined,
  filter: undefined,
  zoom: undefined,
  height: undefined,
  inheritVariant: false,
  syncedGallery: false,
  labels: undefined,
  editable: false,
  readonly: false,
  editPermissions: undefined,
  multiple: true,
  accept: 'image/*',
});

const emit = defineEmits<ImageVariantsViewerEmits>();

// ─── Texts of the interface (injectable; English by default) ────────────────

const text = computed(() => mergeLabels(props.labels));

// ─── Variants: data, declared by whoever uses the component ─────────────────

/**
 * An empty list counts as absent: there is always at least one variant.
 * `false` turns them off: the whole picture only.
 */
const variantList = computed<readonly ImageVariant[]>(() => {
  if (props.variants === false) return NO_VARIANTS;
  return props.variants && props.variants.length > 0 ? props.variants : DEFAULT_VARIANTS;
});

/** The gallery lays the variants side by side: with a single one there is nothing to compare. */
const layoutOptions = computed<readonly ViewerLayout[]>(() =>
  variantList.value.length > 1 ? LAYOUT_OPTIONS : LAYOUT_OPTIONS.filter(l => l !== 'gallery')
);

function availableLayout(layout: ViewerLayout): ViewerLayout {
  return layoutOptions.value.includes(layout) ? layout : 'focus';
}

/**
 * The variant the viewer rests on: the first one. Restore goes back to it, a
 * picture not visited yet opens on it, and an unknown id falls back to it.
 */
function firstVariant(): ImageVariant {
  return variantList.value[0] ?? { id: 'original', framing: 'whole' };
}

function resolveVariantId(id: string | undefined): string {
  return variantList.value.some(v => v.id === id) ? (id as string) : firstVariant().id;
}

/** Its own `label` wins; then the text of its id; then the id itself. */
function labelOfVariant(v: ImageVariant): string {
  return v.label ?? text.value.variants[v.id] ?? v.id;
}

// ─── Selected image: the list is 1..N; with 1 the strip does not even show ──

// Declared here (and not with the rest of the state) because the "shown" state
// right below reads `currentImage` already during setup.
const internalIndex = ref(props.index);

const currentIndex = computed(() =>
  Math.min(Math.max(internalIndex.value, 0), Math.max(props.images.length - 1, 0))
);

/** The SELECTED image — what the strip highlights and the counter counts */
const currentImage = computed<ViewerImage | undefined>(() => props.images[currentIndex.value]);

const currentSrc = computed(() => currentImage.value?.src);

// ─── Copying the image ──────────────────────────────────────────────────────

type CopyState = 'idle' | 'copying' | 'copied' | 'error';
const copyState = ref<CopyState>('idle');
let backToIdle: ReturnType<typeof setTimeout> | undefined;

const copyLabel = computed(() => {
  if (copyState.value === 'copied') return text.value.copied;
  if (copyState.value === 'error') return text.value.copyError;
  return text.value.copy;
});

/** It only announces an outcome: "copying" is noise for whoever listens */
const copyAnnouncement = computed(() =>
  copyState.value === 'copied' || copyState.value === 'error' ? copyLabel.value : ''
);

function scheduleBackToIdle() {
  clearTimeout(backToIdle);
  backToIdle = setTimeout(() => {
    copyState.value = 'idle';
  }, COPIED_DURATION_MS);
}

/**
 * Copies the FILE of the image in focus, never the crop on screen: the
 * variants are presets of focal point over the same `src`, so cropping would
 * ask for a re-render — and whoever copies expects the picture, not the
 * framing it was being looked at in.
 */
async function copyImage() {
  const src = currentSrc.value;
  const image = currentImage.value;
  if (!src || !image || copyState.value === 'copying') return;

  copyState.value = 'copying';
  try {
    await copyImageAsPng(src);
    copyState.value = 'copied';
    emit('copied', image.id);
  } catch (error) {
    copyState.value = 'error';
    emit('copy-error', error);
  } finally {
    scheduleBackToIdle();
  }
}

onBeforeUnmount(() => clearTimeout(backToIdle));

/**
 * The image SHOWN — what is in fact in the main area. It differs from the
 * selected one during the swap: the old one stays on screen until the new one
 * is decoded, and only then everything that depends on the PICTURE (src,
 * focal point, chip, variants) turns at once. The strip and the counter follow
 * the selection right away, because they are the answer to the click.
 */
const shownId = ref(currentImage.value?.id);
const shownSrc = ref(currentImage.value?.src);
const layerReady = ref(true);

const shownImage = computed<ViewerImage | undefined>(
  () => props.images.find(image => image.id === shownId.value) ?? currentImage.value
);

const multi = computed(() => props.images.length > 1);

/** The label of the image shown takes precedence over the one of the organism */
const currentLabel = computed(() => shownImage.value?.label ?? props.label);

const hasHeading = computed(
  () => Boolean(props.title) || Boolean(currentLabel.value) || multi.value || !!props.tags?.length
);

const counterText = computed(() => text.value.counter(currentIndex.value + 1, props.images.length));

/** In a collection, the alt has to say WHICH image is in focus */
const mainAlt = computed(() => {
  const base = props.title ?? text.value.imageAlt;
  return multi.value ? `${base} — ${counterText.value}` : base;
});

/** The area with no image: loading, error or an empty list — never a mute rectangle */
const stateText = computed(() => {
  if (!currentImage.value) return text.value.noImage;
  if (currentImage.value.error) return text.value.imageError;
  if (currentImage.value.loading) return text.value.loadingImage;
  return text.value.noImage;
});

function thumbnailSrc(index: number): string | undefined {
  const item = props.images[index];
  return item?.thumbnail ?? item?.src;
}

/** The thumbnail of the strip of images already frames the focal point of that image */
function thumbnailFocalPoint(index: number): FocalPoint | undefined {
  const focal = props.images[index]?.focalPoint;
  return focal ? { ...focal, padding: CONTEXT_PADDING } : undefined;
}

/** A caption under each picture (angle, origin…) — only when some picture has one */
const hasCaptions = computed(() => props.images.some(image => Boolean(image.caption)));

const imageItems = computed<ThumbnailStripItem[]>(() =>
  props.images.map((image, i) => ({
    id: image.id,
    label: image.caption,
    alt: `${text.value.imagePrefix} ${i + 1}`,
  }))
);

const variantItems = computed<ThumbnailStripItem[]>(() =>
  variantList.value.map(v => ({
    id: v.id,
    label: labelOfVariant(v),
    alt: `${text.value.variantPrefix} ${labelOfVariant(v)}`,
  }))
);

const variantIndex = computed(() =>
  Math.max(
    variantList.value.findIndex(v => v.id === variant.value),
    0
  )
);

function selectVariantByIndex(index: number) {
  const v = variantList.value[index];
  if (v) selectVariant(v);
}

/** Icons of the picker (16×16 rectangles), in the style of the pickers of video calls */
const LAYOUT_ICONS: Record<
  ViewerLayout,
  readonly { x: number; y: number; w: number; h: number }[]
> = {
  focus: [
    { x: 1, y: 1, w: 14, h: 9 },
    { x: 1, y: 12, w: 4, h: 3 },
    { x: 6, y: 12, w: 4, h: 3 },
    { x: 11, y: 12, w: 4, h: 3 },
  ],
  'focus-side': [
    { x: 1, y: 1, w: 10, h: 14 },
    { x: 12, y: 1, w: 3, h: 4 },
    { x: 12, y: 6, w: 3, h: 4 },
    { x: 12, y: 11, w: 3, h: 4 },
  ],
  gallery: [
    { x: 1, y: 1, w: 6.5, h: 6.5 },
    { x: 8.5, y: 1, w: 6.5, h: 6.5 },
    { x: 1, y: 8.5, w: 6.5, h: 6.5 },
    { x: 8.5, y: 8.5, w: 6.5, h: 6.5 },
  ],
  immersive: [{ x: 1, y: 1, w: 14, h: 14 }],
};

// ─── State (single owner): focal point + zoom; the rest is derivation ───────

const zoom = ref(props.zoom ?? ZOOM_MIN);
const variant = ref<string>(resolveVariantId(props.variant));
const filter = ref<ImageFilter>(props.filter ?? 'original');
const directScroll = ref(false);
const fullscreen = ref(false);

/**
 * Synchronisation with the v-model props.
 *
 * The `update:*` go out from a watch of the REF, not from each function that
 * mutates it: that way the indirect paths tell the parent too — `restore()`,
 * which resets several states at once, and `selectVariant()`, which
 * overwrites the filter as a side effect. Emitting only in the handlers left
 * the parent keeping a state different from the one on screen.
 *
 * No risk of a loop: the watch of the prop only assigns a different value,
 * and all these states are primitives.
 */
watch(
  () => props.zoom,
  v => {
    if (v !== undefined && v !== zoom.value) zoom.value = v;
  }
);

watch(
  () => props.variant,
  v => {
    if (v === undefined) return;
    const id = resolveVariantId(v);
    if (id !== variant.value) variant.value = id;
  }
);

/** The list of variants changed under the selection: an id that left falls back to the first. */
watch(variantList, () => {
  const id = resolveVariantId(variant.value);
  if (id !== variant.value) variant.value = id;
});

watch(
  () => props.filter,
  v => {
    if (v !== undefined && v !== filter.value) filter.value = v;
  }
);

watch(variant, v => emit('update:variant', v));
watch(filter, v => emit('update:filter', v));

// ─── Layout: the prop sets the initial one, the picker changes it at runtime ─

const currentLayout = ref<ViewerLayout>(availableLayout(props.layout));

watch(
  () => props.layout,
  layout => {
    currentLayout.value = availableLayout(layout);
  }
);

watch(layoutOptions, () => {
  currentLayout.value = availableLayout(currentLayout.value);
});

function selectLayout(layout: ViewerLayout) {
  if (layout === currentLayout.value) return;
  currentLayout.value = layout;
  emit('update:layout', layout);
}

/**
 * Immersive chrome: in the `immersive` layout AND in full screen — full
 * screen reuses the SAME overlay chrome (never a second overlay).
 */
const immersiveChrome = computed(() => currentLayout.value === 'immersive' || fullscreen.value);

/**
 * The strips go away in the immersive layout — there the chrome is only the
 * image, with the side arrows doing the navigation. In the gallery the strip
 * of variants makes no sense: the grid ALREADY is the variants.
 */
const stripsVisible = computed(
  () => !immersiveChrome.value && (multi.value || currentLayout.value !== 'gallery')
);

/** With a single variant there is nothing to choose: its strip is not rendered. */
const variantsStripVisible = computed(
  () => currentLayout.value !== 'gallery' && props.images.length > 0 && variantList.value.length > 1
);

const stripOrientation = computed(() =>
  currentLayout.value === 'focus-side' ? ('vertical' as const) : ('horizontal' as const)
);

/** In a narrow panel the thumbnail shrinks: 136px would leave only two in sight */
const thumbnailWidth = computed(() => (compact.value ? 96 : 136));
const thumbnailHeight = computed(() => (compact.value ? 54 : 76));

/** Over the picture in the focus layout; beside/below it in the others, with no veil */
const stripAppearance = computed(() =>
  currentLayout.value === 'focus' ? ('overlay' as const) : ('flat' as const)
);

/** A height given by whoever uses the component: the window is theirs, not the image's nor the layout's */
const fixedHeight = computed(() => Boolean(props.height));

const rootClasses = computed(() => ({
  'storytype-image-variants-viewer--fixed-height': fixedHeight.value,
  'storytype-image-variants-viewer--focus-side': currentLayout.value === 'focus-side',
  'storytype-image-variants-viewer--gallery': currentLayout.value === 'gallery',
  'storytype-image-variants-viewer--immersive': immersiveChrome.value,
  'storytype-image-variants-viewer--compact': compact.value,
  'storytype-image-variants-viewer--dropping': dropping.value,
}));

// ─── Compact mode: derived from the MEASURED width of the organism ──────────

/**
 * Measured width of the root (shared ResizeObserver). NEVER a viewport media
 * query: the organism may sit in a narrow panel inside a wide viewport.
 */
const rootWidth = ref<number | null>(null);

const compact = computed(() => rootWidth.value !== null && rootWidth.value < COMPACT_WIDTH);

// ─── Auto-hide overlay (immersive/full screen), like a video player ─────────

const overlayVisible = ref(true);
const pointerOnOverlay = ref(false);
let overlayTimer: ReturnType<typeof setTimeout> | null = null;

const overlayClasses = computed(() => ({
  'storytype-image-variants-viewer__overlay': immersiveChrome.value,
  'storytype-image-variants-viewer__overlay--hidden':
    immersiveChrome.value && !overlayVisible.value,
}));

function armOverlayTimer() {
  if (overlayTimer) clearTimeout(overlayTimer);
  overlayTimer = setTimeout(() => {
    // always visible while the pointer is over the overlay
    if (!pointerOnOverlay.value) overlayVisible.value = false;
  }, OVERLAY_AUTO_HIDE_MS);
}

function showOverlay() {
  overlayVisible.value = true;
  armOverlayTimer();
}

/** A movement of the pointer anywhere in the organism shows the chrome */
function onPointerMove() {
  if (!immersiveChrome.value) return;
  showOverlay();
}

function onOverlayEnter() {
  if (!immersiveChrome.value) return;
  pointerOnOverlay.value = true;
  overlayVisible.value = true;
}

function onOverlayLeave() {
  if (!immersiveChrome.value) return;
  pointerOnOverlay.value = false;
  armOverlayTimer();
}

watch(
  immersiveChrome,
  active => {
    if (active) {
      showOverlay();
    } else {
      if (overlayTimer) clearTimeout(overlayTimer);
      overlayTimer = null;
      overlayVisible.value = true;
      pointerOnOverlay.value = false;
    }
  },
  { immediate: true }
);

/** The focal point of the image shown, with defaults (fallback: the centre of the image) */
const focus = computed<{ x: number; y: number; radius: number }>(() => {
  const focal = shownImage.value?.focalPoint;
  return {
    x: focal?.x ?? 0.5,
    y: focal?.y ?? 0.5,
    radius: focal?.radius ?? FOCAL_POINT_DEFAULTS.radius,
  };
});

const currentFocal = ref<{ x: number; y: number }>({ x: focus.value.x, y: focus.value.y });

/**
 * The focal point of the atom is DERIVED from { currentFocal, zoom }:
 * radius = 0.5/(zoom/100). At 100% there is no focal point — the whole image
 * shows through `fit: contain`. There is never a transform/scale beside it.
 */
const atomFocalPoint = computed<FocalPoint | undefined>(() =>
  zoom.value <= ZOOM_MIN
    ? undefined
    : {
        x: currentFocal.value.x,
        y: currentFocal.value.y,
        radius: zoomToRadius(zoom.value),
        padding: 0,
      }
);

const mainFit = computed<Fit>(() => (zoom.value > ZOOM_MIN ? 'cover' : 'contain'));

watch(zoom, level => {
  emit('zoom', level);
  emit('update:zoom', level);
});

watch(
  () => shownImage.value?.focalPoint,
  () => {
    currentFocal.value = { x: focus.value.x, y: focus.value.y };
  }
);

// ─── Changing image: the person keeps the mode of analysis ──────────────────

watch(
  () => props.index,
  v => {
    if (v !== undefined && v !== internalIndex.value) internalIndex.value = v;
  }
);

/**
 * The list may shrink at runtime (it is reloaded, the person removes one).
 * Without this the INTERNAL index would stay larger than the list — the
 * screen shows the last item (through `currentIndex`), but a later growth
 * would jump to a place nobody asked for.
 */
watch(
  () => props.images.length,
  total => {
    const limit = Math.max(total - 1, 0);
    if (internalIndex.value > limit) internalIndex.value = limit;
  }
);

// ─── Editing: the component emits the intention, whoever uses it saves ──────

const editingActive = computed(() => props.editable && !props.readonly);
const permissions = computed(() => mergeEditPermissions(props.editPermissions));
const acceptsUpload = computed(() => editingActive.value && permissions.value.upload);

const canReorder = computed(
  () =>
    editingActive.value && permissions.value.reorder && props.multiple && props.images.length > 1
);

function removeCurrent() {
  const image = currentImage.value;
  if (image) emit('remove', image.id);
}

/** Id of the image in focus during a reorder that has not been applied yet */
let focusAfterReorder: string | null = null;

function reorderByIndices(from: number, to: number) {
  const ids = props.images.map(image => image.id);
  if (from === to || from < 0 || to < 0 || from >= ids.length || to >= ids.length) return;
  const [moved] = ids.splice(from, 1);
  if (moved === undefined) return;
  ids.splice(to, 0, moved);
  focusAfterReorder = currentImage.value?.id ?? null;
  emit('reorder', ids);
}

/**
 * Synchronous: the selection has to be in its new place BEFORE any other
 * watcher reads the image in focus, otherwise the picture that fell on the
 * old index would start a swap in the main area.
 */
watch(
  () => props.images.map(image => image.id),
  ids => {
    const id = focusAfterReorder;
    focusAfterReorder = null;
    if (!id) return;
    const next = ids.indexOf(id);
    if (next < 0 || next === internalIndex.value) return;
    internalIndex.value = next;
    emit('image', next);
    emit('update:index', next);
  },
  { flush: 'sync' }
);

const pointerOver = ref(false);
const dropping = ref(false);
let dragDepth = 0;

/** A file dragged from outside — the drag of the thumbnails has its own type and does not count */
function carriesFiles(data: DataTransfer | null | undefined): boolean {
  return Array.from(data?.types ?? []).includes('Files');
}

function onDragEnter(event: DragEvent) {
  if (!acceptsUpload.value || !carriesFiles(event.dataTransfer)) return;
  event.preventDefault();
  dragDepth++;
  dropping.value = true;
}

function onDragOver(event: DragEvent) {
  if (!acceptsUpload.value || !carriesFiles(event.dataTransfer)) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
}

function onDragLeave() {
  if (!dropping.value) return;
  dragDepth = Math.max(dragDepth - 1, 0);
  if (dragDepth === 0) dropping.value = false;
}

function uploadFiles(list: ArrayLike<File> | null | undefined, origin: FileOrigin) {
  const files = filterAcceptedFiles(Array.from(list ?? []), props.accept, props.multiple);
  if (files.length > 0) emit('upload-files', files, origin);
  return files.length > 0;
}

function onDrop(event: DragEvent) {
  dragDepth = 0;
  dropping.value = false;
  if (!acceptsUpload.value || !carriesFiles(event.dataTransfer)) return;
  event.preventDefault();
  uploadFiles(event.dataTransfer?.files, 'drop');
}

function isEditableField(target: Element | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.matches('input, textarea, select');
}

/**
 * Pasting belongs to the component when the focus is in it, or when the
 * pointer is over it and nobody else is typing — in a form, pasting text into
 * another field still belongs to the other field.
 */
function onDocumentPaste(event: ClipboardEvent) {
  if (!acceptsUpload.value) return;
  const root = rootRef.value;
  if (!root) return;
  const active = document.activeElement;
  const focusInside = !!active && root.contains(active);
  if (!focusInside && !(pointerOver.value && !isEditableField(active))) return;
  if (uploadFiles(event.clipboardData?.files, 'paste')) event.preventDefault();
}

function selectImage(index: number) {
  const target = Math.min(Math.max(index, 0), Math.max(props.images.length - 1, 0));
  if (target === currentIndex.value) return;
  internalIndex.value = target;
  emit('image', target);
  emit('update:index', target);
}

/**
 * Frames the focal point of the current image again, keeping the variant and
 * the filter: variant/filter are the person's MODE OF ANALYSIS, not a
 * property of the picture; the inherited pan would point nowhere in the new
 * picture, and the zoom goes back to the preset of the variant in force.
 */
function reframe() {
  currentFocal.value = { x: focus.value.x, y: focus.value.y };
  zoom.value = presetZoom(currentVariant.value);
  galleryInteracted.value = false;
}

// ─── Swapping images: the old one stays until the new one is ready ──────────

let swapToken = 0;
let swapTimer: ReturnType<typeof setTimeout> | null = null;
const prefetched = new Set<string>();

/**
 * The camera of each picture (variant, zoom and pan), remembered by id: a
 * zoom on picture 1 does not leak into picture 2, and coming back to picture
 * 1 gives back what it had. The filter stays out — it is a treatment of the
 * screen, and holds for all of them.
 */
interface PictureCamera {
  variant: string;
  zoom: number;
  x: number;
  y: number;
}

const pictureCameras = new Map<string, PictureCamera>();

function keepCameraOfShownPicture() {
  if (!shownId.value) return;
  pictureCameras.set(shownId.value, {
    variant: variant.value,
    zoom: zoom.value,
    x: currentFocal.value.x,
    y: currentFocal.value.y,
  });
}

/** A new picture: the first variant and the whole image, or — opt-in — the current variant on its preset */
function openNewPicture() {
  if (props.inheritVariant) {
    reframe();
    return;
  }
  variant.value = firstVariant().id;
  currentFocal.value = { x: focus.value.x, y: focus.value.y };
  zoom.value = ZOOM_MIN;
  galleryInteracted.value = false;
  galleryCameras.value = {};
}

function applyCameraOfPicture(id: string | undefined) {
  const kept = id ? pictureCameras.get(id) : undefined;
  if (!kept) {
    openNewPicture();
    return;
  }
  variant.value = resolveVariantId(kept.variant);
  currentFocal.value = { x: kept.x, y: kept.y };
  zoom.value = kept.zoom;
  galleryInteracted.value = false;
  galleryCameras.value = {};
}

/**
 * Preloads the neighbours of the image in focus: when the person moves on,
 * the decoding has already happened and the swap is immediate. Only the full
 * size — the thumbnail is already in the strip.
 */
function prefetchNeighbours() {
  for (const j of [currentIndex.value - 1, currentIndex.value + 1]) {
    const src = props.images[j]?.src;
    if (!src || prefetched.has(src)) continue;
    prefetched.add(src);
    new Image().src = src;
  }
}

function finishSwap(token: number, image: ViewerImage | undefined) {
  if (token !== swapToken) return; // a newer swap has already won over this one
  if (swapTimer) clearTimeout(swapTimer);
  swapTimer = null;

  const pictureChanged = image?.id !== shownId.value || image?.src !== shownSrc.value;
  const anotherPicture = image?.id !== shownId.value;
  if (anotherPicture) keepCameraOfShownPicture();
  shownId.value = image?.id;
  shownSrc.value = image?.src;
  if (pictureChanged) layerReady.value = !image?.src;
  if (anotherPicture) applyCameraOfPicture(image?.id);
  prefetchNeighbours();
}

/**
 * The old image stays on screen until the new one is DECODED — no skeleton
 * between one picture and the other. But with a ceiling: a slow decoding or
 * an unavailable `decode()` (jsdom, an old browser) swap anyway, and the atom
 * shows the loading. Swaps in a burst: only the last one finishes.
 */
function swapTo(image: ViewerImage | undefined) {
  const token = ++swapToken;
  if (swapTimer) clearTimeout(swapTimer);
  swapTimer = null;

  const src = image?.src;
  const pre = src ? new Image() : null;
  if (pre && src) pre.src = src;

  if (!pre || typeof pre.decode !== 'function') {
    finishSwap(token, image);
    return;
  }

  const finish = () => finishSwap(token, image);
  pre.decode().then(finish, finish);
  swapTimer = setTimeout(finish, SWAP_MAX_WAIT_MS);
}

// Fires when the index changes AND when the item of that index gets another
// src (the list was reloaded, the blob arrived) — in both cases the picture
// is another one.
watch(
  () => [currentImage.value?.id, currentSrc.value] as const,
  ([id, src], previous) => {
    if (id === previous?.[0] && src === previous?.[1]) return;
    swapTo(currentImage.value);
  }
);

function onMainError() {
  layerReady.value = true; // the atom shows the error; it cannot stay invisible
}

// ─── Variants: presets of the atom over the SAME src ────────────────────────

/**
 * Not every image of the collection comes with a focal point. Without it, the
 * crops have nothing to lean on: falling on the default `radius` (0.1) would
 * give a 500% zoom on the CENTRE of the picture — a blur that is not "the
 * subject" nor anything else. So, without a focal point, every variant shows
 * the whole image; what tells a variant with a filter apart there is the
 * filter, which does not depend on a crop.
 */
const hasFocalPoint = computed(() => Boolean(shownImage.value?.focalPoint));

interface Preset {
  fit: Fit;
  focalPoint?: FocalPoint;
}

const WHOLE: Preset = { fit: 'contain' };

const presets = computed<Record<string, Preset>>(() => {
  const byId: Record<string, Preset> = {};
  const f = focus.value;
  for (const v of variantList.value) {
    if (v.framing === 'whole' || !hasFocalPoint.value) {
      byId[v.id] = WHOLE;
      continue;
    }
    const focalPoint: FocalPoint = { x: f.x, y: f.y, radius: f.radius };
    if (v.padding !== undefined) focalPoint.padding = v.padding;
    byId[v.id] = { fit: 'cover', focalPoint };
  }
  return byId;
});

function presetOf(id: string): Preset {
  return presets.value[id] ?? WHOLE;
}

const currentVariant = computed<ImageVariant>(
  () => variantList.value.find(v => v.id === variant.value) ?? firstVariant()
);

function selectVariant(v: ImageVariant) {
  variant.value = v.id;
  currentFocal.value = { x: focus.value.x, y: focus.value.y };
  zoom.value = presetZoom(v);
  filter.value = v.filter ?? 'original';
  emit('variant', v.id);
}

// ─── Side navigation (immersive/full screen): arrows, ←/→, swipe, label ─────

/**
 * Arrows/shortcuts/swipe exist where there is the main image with the overlay
 * chrome: immersive and full screen (the gallery in full screen has no main
 * image) — and where there is something to walk through: several images, or
 * several variants of the single one.
 */
const arrowsVisible = computed(
  () =>
    immersiveChrome.value &&
    currentLayout.value !== 'gallery' &&
    props.images.length > 0 &&
    (multi.value || variantList.value.length > 1)
);

/** The controls laid over the image take part in the SAME auto-hide of the chrome */
const immersiveControlClasses = computed(() => ({
  'storytype-image-variants-viewer__overlay--hidden':
    immersiveChrome.value && !overlayVisible.value,
}));

/** Short-lived label of the change ("Detail · 3/4") — it goes away with the auto-hide */
const ephemeralLabel = ref<string | null>(null);

watch(overlayVisible, visible => {
  if (!visible) ephemeralLabel.value = null;
});

/**
 * Walks through the variants in an endless circle. The change starts from the
 * CURRENT framing (the focal point/zoom in force on screen): the state jumps
 * straight to the preset of the next variant and the journey is the
 * `smoothTransition` of the atom — CSS animates from the current value to the
 * new one, never an animation state running beside it.
 */
function navigateVariant(delta: number) {
  const list = variantList.value;
  if (list.length < 2) return;
  const index = (variantIndex.value + delta + list.length) % list.length;
  const next = list[index];
  if (!next) return;
  selectVariant(next);
  ephemeralLabel.value = `${labelOfVariant(next)} · ${index + 1}/${list.length}`;
  showOverlay();
}

/** Walks through the images of the collection in a circle (it only makes sense with more than one) */
function navigateImage(delta: number) {
  const total = props.images.length;
  if (total < 2) return;
  const target = (currentIndex.value + delta + total) % total;
  selectImage(target);
  ephemeralLabel.value = `${text.value.imagePrefix} ${target + 1}/${total}`;
  showOverlay();
}

/**
 * Main axis (side arrows, ←/→, swipe): with SEVERAL images it walks between
 * images — that is what one expects of a collection; with a single one, it
 * walks between the variants. The vertical axis (↑/↓) always stays with the
 * variants.
 */
function navigate(delta: number) {
  if (multi.value) navigateImage(delta);
  else navigateVariant(delta);
}

// A horizontal swipe navigates ONLY at 100% zoom (where there is no pan);
// with zoom > 100% the drag is still the pan of the atom.
let swipeStart: { x: number; y: number } | null = null;

function onAreaPointerDown(event: PointerEvent) {
  swipeStart =
    arrowsVisible.value && zoom.value <= ZOOM_MIN ? { x: event.clientX, y: event.clientY } : null;
}

function onAreaPointerUp(event: PointerEvent) {
  const start = swipeStart;
  swipeStart = null;
  if (!start || !arrowsVisible.value || zoom.value > ZOOM_MIN) return;

  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) <= Math.abs(dy)) return;

  navigate(dx < 0 ? 1 : -1);
}

function onAreaPointerCancel() {
  swipeStart = null;
}

// ─── Gallery: a camera per cell (default) or a single { focal, zoom } (opt-in) ─

/**
 * At rest each cell shows the PRESET of its variant (to compare without
 * clicking). From the first interaction on (zoom/pan):
 * - default: the cell gets its OWN camera — moving one cell does not move
 *   the others;
 * - `syncedGallery`: all of them start deriving from the SAME
 *   `{ currentFocal, zoom }` of the organism, to compare the same framing
 *   under each treatment.
 */
const galleryInteracted = ref(false);

interface CellCamera {
  x: number;
  y: number;
  zoom: number;
}

const galleryCameras = ref<Record<string, CellCamera>>({});

watch(currentLayout, layout => {
  // entering the gallery goes back to rest: presets side by side is the purpose
  if (layout === 'gallery') {
    galleryInteracted.value = false;
    galleryCameras.value = {};
  }
});

/**
 * The grid under a fixed height: as close to a square as the number of
 * variants allows (4 → 2×2, 6 → 3×2, 2 → 2×1), filling the body.
 */
const galleryGrid = computed(() => {
  const total = variantList.value.length;
  const columns = Math.ceil(Math.sqrt(total));
  return {
    '--storytype-image-variants-viewer-gallery-columns': String(columns),
    '--storytype-image-variants-viewer-gallery-rows': String(Math.ceil(total / columns)),
  };
});

/** The camera of the cell, created from its preset at the first interaction */
function cameraOfCell(v: ImageVariant): CellCamera {
  const existing = galleryCameras.value[v.id];
  if (existing) return existing;
  galleryCameras.value = {
    ...galleryCameras.value,
    [v.id]: { x: focus.value.x, y: focus.value.y, zoom: presetZoom(v) },
  };
  // the reactive proxy, not the raw object: mutating the raw one would not re-render
  return galleryCameras.value[v.id] as CellCamera;
}

/** The zoom of the preset of the variant — 100% when there is no focal point to anchor on */
function presetZoom(v: ImageVariant): number {
  if (v.framing === 'whole' || !hasFocalPoint.value) return ZOOM_MIN;
  return radiusToZoom(focus.value.radius + (v.padding ?? 0));
}

/** Seeds the shared state from the preset of the cell that was interacted with */
function seedGallery(v: ImageVariant) {
  if (galleryInteracted.value) return;
  galleryInteracted.value = true;
  currentFocal.value = { x: focus.value.x, y: focus.value.y };
  zoom.value = presetZoom(v);
}

function cellFocalPoint(v: ImageVariant): FocalPoint | undefined {
  if (props.syncedGallery) {
    return galleryInteracted.value ? atomFocalPoint.value : presetOf(v.id).focalPoint;
  }
  const cam = galleryCameras.value[v.id];
  if (!cam) return presetOf(v.id).focalPoint;
  return cam.zoom <= ZOOM_MIN
    ? undefined
    : { x: cam.x, y: cam.y, radius: zoomToRadius(cam.zoom), padding: 0 };
}

function cellFit(v: ImageVariant): Fit {
  if (props.syncedGallery) {
    return galleryInteracted.value ? mainFit.value : presetOf(v.id).fit;
  }
  const cam = galleryCameras.value[v.id];
  if (!cam) return presetOf(v.id).fit;
  return cam.zoom > ZOOM_MIN ? 'cover' : 'contain';
}

function cellPannable(v: ImageVariant): boolean {
  if (props.syncedGallery) {
    return galleryInteracted.value ? zoom.value > ZOOM_MIN : v.framing !== 'whole';
  }
  const cam = galleryCameras.value[v.id];
  return cam ? cam.zoom > ZOOM_MIN : v.framing !== 'whole';
}

function onCellWheel(v: ImageVariant, event: WheelEvent) {
  const zoomGesture = event.ctrlKey || event.metaKey || directScroll.value || fullscreen.value;
  if (!zoomGesture) return; // a plain scroll keeps scrolling the page

  event.preventDefault();
  const step = event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
  if (props.syncedGallery) {
    seedGallery(v);
    applyZoom(zoom.value + step);
    return;
  }
  const cam = cameraOfCell(v);
  cam.zoom = clampZoom(cam.zoom + step);
}

function onCellDoubleClick(v: ImageVariant) {
  if (props.syncedGallery) {
    seedGallery(v);
    toggleDoubleClickZoom();
    return;
  }
  const cam = cameraOfCell(v);
  cam.zoom = cam.zoom === ZOOM_MIN ? 200 : ZOOM_MIN;
}

/** A pan in a cell: it edits its camera — or the shared one, when synced */
function onCellPan(v: ImageVariant, focal: FocalPoint) {
  if (props.syncedGallery) {
    seedGallery(v);
    currentFocal.value = { x: focal.x, y: focal.y };
    return;
  }
  const cam = cameraOfCell(v);
  cam.x = focal.x;
  cam.y = focal.y;
}

// ─── Filters: a CSS `filter` on the wrapper — non-destructive ───────────────

/** An id of its own per instance — several viewers may live on the same page */
const sharpenId = `storytype-image-variants-viewer-sharpen-${Math.random().toString(36).slice(2, 10)}`;

const FILTER_CSS: Record<Exclude<ImageFilter, 'original' | 'sharpen'>, string> = {
  grayscale: 'grayscale(1)',
  contrast: 'contrast(1.4)',
};

function cssOfFilter(f: ImageFilter | undefined): string | undefined {
  if (!f || f === 'original') return undefined;
  if (f === 'sharpen') return `url(#${sharpenId})`;
  return FILTER_CSS[f];
}

const filterCss = computed(() => cssOfFilter(filter.value));

function selectFilter(f: ImageFilter) {
  filter.value = f;
  emit('filter', f);
}

// ─── Geometry: measuring the area + the natural dimensions of the image ─────

// useTemplateRef (and not ref()) on purpose: the Storybook pipeline makes the
// template lose the binding metadata of the script-setup, and refs held in a
// variable are left orphaned — useTemplateRef resolves by key and works in
// both worlds.
const rootRef = useTemplateRef<HTMLElement>('rootRef');
const stableWindowHeight = ref<number | null>(null);
const bodyRef = useTemplateRef<HTMLElement>('bodyRef');
const bodyWidth = ref<number | null>(null);
const areaRef = useTemplateRef<HTMLElement>('areaRef');
const areaPx = ref<{ width: number; height: number } | null>(null);
/** Dimensions of the image IN FOCUS — the geometry of zoom/pan (it changes at every swap) */
const naturalDimensions = ref<Dimensions | null>(null);

/**
 * The proportion of the WINDOW, and not of the picture: the first image
 * measured sets the rectangle, and changing picture in the collection never
 * resizes the card — those of another proportion go in with `contain`, with a
 * band left over. Without this, a portrait picture after a landscape one
 * tripled the height of the component and pushed down everything below it on
 * the page.
 */
const referenceDimensions = ref<Dimensions | null>(null);

let resizeObserver: ResizeObserver | null = null;

/**
 * EXPLICIT height of the body in the two focus layouts — the same formula in
 * both (width/proportion of the image) guarantees that switching focus ↔
 * focus-side NEVER changes the size of the window: what changes is the size of
 * the image in focus. In the focus layout the strips FLOAT over the image, so
 * they do not enter the sum; in focus-side they take the column on the right,
 * within the same height. Out of the focus layouts (or when compact), the body
 * flows again.
 */
const bodyHeight = computed(() => {
  if (fixedHeight.value) return undefined; // the body flows within the height of the root
  const focusOrSide = currentLayout.value === 'focus' || currentLayout.value === 'focus-side';
  const n = referenceDimensions.value;
  if (!focusOrSide || compact.value || !n || !bodyWidth.value) return undefined;
  const areaHeight = bodyWidth.value / (n.width / n.height);
  return `${Math.round(areaHeight)}px`;
});

/**
 * In the immersive layout (a window, not full screen) the root stays PINNED
 * at the last stable height measured out of it — entering the immersive
 * layout never shrinks the window; the image is what grows to fill it. With
 * no stable sample (the component is born immersive), the root flows.
 */
const rootHeight = computed(() => {
  if (fixedHeight.value && !fullscreen.value) return props.height;
  if (currentLayout.value !== 'immersive' || fullscreen.value) return undefined;
  return stableWindowHeight.value ? `${stableWindowHeight.value}px` : undefined;
});

/**
 * The proportion of the main area: the one of the natural image (every
 * variant fills the SAME rectangle — the container never changes size when
 * switching). A provisional 3/2 before the load; in immersive/full screen the
 * area is flex and takes the room, with no proportion imposed.
 */
const areaAspectRatio = computed(() => {
  if (immersiveChrome.value) return undefined;
  // fixed height: the area takes what is left and the image goes in contain —
  // except in focus-side, where the proportion is what gives the column its width
  if (fixedHeight.value && currentLayout.value !== 'focus-side') return undefined;
  const n = referenceDimensions.value;
  return n ? `${n.width} / ${n.height}` : '3 / 2';
});

function onMainLoad() {
  layerReady.value = true;
  const layers = areaRef.value?.querySelectorAll<HTMLElement>(
    '.storytype-image-variants-viewer__layer'
  );
  const layer = layers ? Array.from(layers).find(c => c.dataset.src === shownSrc.value) : undefined;
  const img = (layer ?? areaRef.value)?.querySelector('img');
  if (img?.naturalWidth && img.naturalHeight) {
    naturalDimensions.value = { width: img.naturalWidth, height: img.naturalHeight };
    referenceDimensions.value ??= naturalDimensions.value;
  }
}

/**
 * Another item opened (an entirely new list) deserves a new window; changing
 * picture WITHIN the same list does not — nor editing the list (upload,
 * remove, reorder), which is still the same item.
 */
watch(
  () => props.images.map(image => image.id),
  (ids, previous) => {
    const alive = new Set(ids);
    const sameItem = (previous ?? []).some(id => alive.has(id));
    if (!sameItem) referenceDimensions.value = null;
    for (const id of pictureCameras.keys()) if (!alive.has(id)) pictureCameras.delete(id);
  }
);

/**
 * The transform in force of the main image — the same pipeline of the atom
 * (`processImage`), the single source of the geometry.
 */
function mainTransform() {
  const natural = naturalDimensions.value;
  const area = areaPx.value;
  if (!natural || !area) return null;

  const focal = atomFocalPoint.value;
  if (focal) {
    const { focalPointPx, paddingPx } = focalPointToPixels(focal, natural);
    return processImage({
      image: { x: 0, y: 0, width: natural.width, height: natural.height },
      focalPoint: focalPointPx,
      padding: paddingPx,
      canvas: area,
      fit: 'cover',
    });
  }

  // 100%: the whole image through contain
  const scale = Math.min(area.width / natural.width, area.height / natural.height);
  return {
    cropRegion: { x: 0, y: 0, width: natural.width, height: natural.height },
    renderTransform: {
      scale,
      scaleX: scale,
      scaleY: scale,
      offsetX: (area.width - natural.width * scale) / 2,
      offsetY: (area.height - natural.height * scale) / 2,
    },
  };
}

/** The inverse of the transform: which point of the image (px) is under the cursor of the area */
function imagePointUnder(cursor: { x: number; y: number }) {
  const r = mainTransform();
  if (!r) return null;
  const t = r.renderTransform;
  const c = r.cropRegion;
  return {
    x: c.x + (cursor.x - t.offsetX) / t.scaleX,
    y: c.y + (cursor.y - t.offsetY) / t.scaleY,
  };
}

// ─── Zoom: an edit of the focal point (never a scale beside it) ─────────────

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

/**
 * Changes the zoom level. With `cursor` (coordinates of the area), it shifts
 * x/y of the focal point through the inverse of the transform so that the
 * point of the image under the cursor stays under it (zoom centred on the
 * cursor).
 */
function applyZoom(level: number, cursor?: { x: number; y: number }) {
  const target = clampZoom(level);
  if (target === zoom.value) return;

  const natural = naturalDimensions.value;
  const area = areaPx.value;
  if (cursor && natural && area && target > ZOOM_MIN) {
    const p = imagePointUnder(cursor);
    if (p) {
      // The size of the new window (cover) — the centre only enters through the clamp at the edges
      const { focalPointPx, paddingPx } = focalPointToPixels(
        {
          x: clamp01(p.x / natural.width),
          y: clamp01(p.y / natural.height),
          radius: zoomToRadius(target),
          padding: 0,
        },
        natural
      );
      const window = processImage({
        image: { x: 0, y: 0, width: natural.width, height: natural.height },
        focalPoint: focalPointPx,
        padding: paddingPx,
        canvas: area,
        fit: 'cover',
      }).cropRegion;

      const fractionX = cursor.x / area.width;
      const fractionY = cursor.y / area.height;
      currentFocal.value = {
        x: clamp01((p.x - (fractionX - 0.5) * window.width) / natural.width),
        y: clamp01((p.y - (fractionY - 0.5) * window.height) / natural.height),
      };
    }
  }

  zoom.value = target;
}

function onWheel(event: WheelEvent) {
  const zoomGesture = event.ctrlKey || event.metaKey || directScroll.value || fullscreen.value;
  if (!zoomGesture) return; // a plain scroll keeps scrolling the page

  event.preventDefault();
  const step = event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
  const rect = areaRef.value?.getBoundingClientRect();
  applyZoom(
    zoom.value + step,
    rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : undefined
  );
}

function toggleDoubleClickZoom() {
  applyZoom(zoom.value === ZOOM_MIN ? 200 : ZOOM_MIN);
}

function restore() {
  currentFocal.value = { x: focus.value.x, y: focus.value.y };
  zoom.value = ZOOM_MIN;
  variant.value = firstVariant().id;
  galleryInteracted.value = false; // the gallery goes back to the presets (end of the sync)
  galleryCameras.value = {}; // ...and each cell goes back to its own
}

/** The drag of the atom (pannable) — the organism owns the state */
function onPan(focal: FocalPoint) {
  currentFocal.value = { x: focal.x, y: focal.y };
}

// ─── Scroll capture: a click inside turns it on, Esc/a click outside turns it off ─

function onDocumentClick(event: MouseEvent) {
  if (!rootRef.value?.contains(event.target as Node)) directScroll.value = false;
}

/**
 * The listener is on the `document` (the immersive layout navigates even with
 * the chrome hidden), so it has to give the arrows back to whoever is
 * EDITING: in a form the organism shares the page with inputs, and hijacking
 * ←/→ there would be a typing bug. The same holds for the strip of
 * thumbnails, which has its own navigation (the tablist pattern) and would
 * navigate twice.
 */
function isTargetThatUsesArrows(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.closest('[role="tablist"]')) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') directScroll.value = false;

  if (isTargetThatUsesArrows(event.target)) return;

  // ←/→ (images, or variants when there is a single image) and ↑/↓ (variants)
  // navigate in immersive/full screen — ALWAYS, even with the chrome hidden by
  // the auto-hide.
  if (!arrowsVisible.value) return;
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    navigate(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    navigate(1);
  } else if (multi.value && event.key === 'ArrowUp') {
    event.preventDefault();
    navigateVariant(-1);
  } else if (multi.value && event.key === 'ArrowDown') {
    event.preventDefault();
    navigateVariant(1);
  }
}

// ─── Full screen (Fullscreen API) ───────────────────────────────────────────

function toggleFullscreen() {
  if (document.fullscreenElement) {
    void document.exitFullscreen?.();
  } else {
    void rootRef.value?.requestFullscreen?.();
  }
}

function onFullscreenChange() {
  const active =
    !!document.fullscreenElement && rootRef.value?.contains(document.fullscreenElement) === true;
  if (active === fullscreen.value) return;
  fullscreen.value = active;
  emit('fullscreen', active);
}

// ─── Lifecycle ──────────────────────────────────────────────────────────────

function ensureResizeObserver(): ResizeObserver {
  if (resizeObserver) return resizeObserver;
  resizeObserver = new ResizeObserver(entries => {
    for (const entry of entries) {
      const rect = entry.contentRect;
      if (!rect) continue;

      // Root: feeds the compact mode (a measured width, never the viewport)
      if (entry.target === rootRef.value) {
        if (rect.width) rootWidth.value = Math.round(rect.width);
        if (rect.height && !immersiveChrome.value) {
          // border-box: the pin has to include the padding of the root (the
          // immersive layout zeroes the padding, so the content box would lie
          // by 32px)
          const border =
            entry.borderBoxSize?.[0]?.blockSize ??
            (entry.target as HTMLElement).offsetHeight ??
            rect.height;
          stableWindowHeight.value = Math.round(border);
        }
        continue;
      }

      // Body: feeds the explicit height of the focus layouts
      if (entry.target === bodyRef.value) {
        if (rect.width && bodyWidth.value !== Math.round(rect.width)) {
          bodyWidth.value = Math.round(rect.width);
        }
        continue;
      }

      // Main area: feeds the geometry of the zoom/focal point
      if (entry.target !== areaRef.value || !rect.width || !rect.height) continue;
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (areaPx.value?.width !== width || areaPx.value?.height !== height) {
        areaPx.value = { width, height };
      }
    }
  });
  return resizeObserver;
}

/**
 * The observation is registered by immediate watchers over the refs
 * THEMSELVES (not in onMounted): the Storybook renderer mounts the story again
 * for the play function and a registration through a hook lost the element —
 * the watcher observes as soon as the ref points to an element, whenever that
 * is.
 */
function observeRef(target: typeof rootRef, onGone?: () => void): void {
  watch(
    target,
    (el, previous) => {
      const observer = ensureResizeObserver();
      if (previous) observer.unobserve(previous);
      if (el) observer.observe(el);
      else onGone?.();
    },
    { immediate: true, flush: 'post' }
  );
}

observeRef(rootRef);
observeRef(bodyRef, () => {
  bodyWidth.value = null;
});
// The main area enters and leaves the DOM with the layout (the gallery has no main image)
observeRef(areaRef, () => {
  areaPx.value = null;
});

onMounted(() => {
  prefetchNeighbours();
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onDocumentKeydown);
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('paste', onDocumentPaste);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (overlayTimer) clearTimeout(overlayTimer);
  overlayTimer = null;
  if (swapTimer) clearTimeout(swapTimer);
  swapTimer = null;
  swapToken++; // a decoding that arrives after the unmount touches nothing
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onDocumentKeydown);
  document.removeEventListener('fullscreenchange', onFullscreenChange);
  document.removeEventListener('paste', onDocumentPaste);
});
</script>

<style scoped lang="scss">
/*
  Colour tokens, named by ROLE and not by hue.
  Each one reads a public `--storytype-image-viewer-*` property with a fallback
  on the original colour, so whoever defines nothing keeps seeing the dark
  theme, and whoever defines them (on an ancestor or on the component itself,
  for instance mapping them to the theme of the host application) changes the
  whole look without touching the component. The family is shared: the strip
  of thumbnails and the edit bar read the same properties. A single point of
  fallback: the rules below use only these variables.
*/
$background: var(--storytype-image-viewer-background, #0f172a);
$background-deep: var(--storytype-image-viewer-background-deep, #020617);

$text: var(--storytype-image-viewer-text, #e2e8f0);
$text-strong: var(--storytype-image-viewer-text-strong, #f1f5f9);
$text-soft: var(--storytype-image-viewer-text-soft, #cbd5e1);
$text-muted: var(--storytype-image-viewer-text-muted, #94a3b8);
/*
  #64748b over the background (#0f172a) gives 3.75:1 — it fails the contrast
  check on the 11px of the "image preserved" label, which asks for 4.5:1.
  #7c8ba1 gives 5.16:1 and is still more discreet than the muted text.
*/
$text-subtle: var(--storytype-image-viewer-text-subtle, #7c8ba1);

$border: var(--storytype-image-viewer-border, rgba(148, 163, 184, 0.35));
$surface-subtle: var(--storytype-image-viewer-surface-subtle, rgba(148, 163, 184, 0.12));

$accent: var(--storytype-image-viewer-accent, #3b82f6);
$accent-background: var(--storytype-image-viewer-accent-background, rgba(59, 130, 246, 0.25));
$accent-background-subtle: var(
  --storytype-image-viewer-accent-background-subtle,
  rgba(59, 130, 246, 0.15)
);
$accent-ring: var(--storytype-image-viewer-accent-ring, rgba(59, 130, 246, 0.55));
/*
  The accent for a GLYPH/TEXT over the subtle accent surface — it is not the
  same as the one of the selection ring. The pure accent (#3b82f6) over the
  composite of the subtle accent background on the chrome measures 4.01:1, and
  normal text asks for 4.5:1 (WCAG 1.4.3), measured on the copy button; this
  tone gives 5.8:1 on the same pair. The ring and the border of the selection
  stay on the accent: there the ruler is the one of a graphical component
  (3:1), and lightening it would change the language of the whole selection.
*/
$accent-text: var(--storytype-image-viewer-accent-text, #60a5fa);

$chip-background: var(--storytype-image-viewer-chip-background, #1d4ed8);
$chip-text: var(--storytype-image-viewer-chip-text, #fff);

/* A failed action of the chrome (today: copying). #f87171 gives 4.6:1 over the
   background; the pure #ef4444 fails the contrast of small text. */
$danger: var(--storytype-image-viewer-danger, #f87171);

$overlay-strong: var(--storytype-image-viewer-overlay-strong, rgba(2, 6, 23, 0.85));
$overlay-medium: var(--storytype-image-viewer-overlay-medium, rgba(2, 6, 23, 0.7));
$overlay-light: var(--storytype-image-viewer-overlay-light, rgba(2, 6, 23, 0.55));

.storytype-image-variants-viewer {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  background: $background;
  color: $text;
}

/* ─── Layouts ──────────────────────────────────────────────────────────── */

/* focus: the image takes the whole body and the strips FLOAT over its bottom
   — that is why the body is the anchor of the positioning */
.storytype-image-variants-viewer__body {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.storytype-image-variants-viewer__strips {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.storytype-image-variants-viewer:not(.storytype-image-variants-viewer--focus-side):not(
    .storytype-image-variants-viewer--gallery
  ):not(.storytype-image-variants-viewer--compact)
  .storytype-image-variants-viewer__strips {
  position: absolute;
  inset-inline: 8px;
  inset-block-end: 8px;
  z-index: 1;
  /*
    It never swallows the whole picture. `auto` and not `hidden`: with little
    height what is left is scrolling inside the card — clipping would hide the
    label of the variant, which is what the person reads.
  */
  max-block-size: 60%;
  overflow-y: auto;
}

/*
  Compact (a narrow panel, for instance a half-width field of a form): the
  overlay would cover nearly the whole picture, so the strips go back to the
  flow, below it.
*/
.storytype-image-variants-viewer--compact .storytype-image-variants-viewer__strips {
  position: static;
}

/* Gallery: the strip of images comes BEFORE the grid of variants */
.storytype-image-variants-viewer--gallery .storytype-image-variants-viewer__strips {
  order: -1;
}

/* ─── Fixed height (the `height` prop): everything fits the given height ────
   The body and the area become flex and take what is left; the gallery
   becomes a grid that fills the body; the strips in the flow (compact) do not
   shrink. */
.storytype-image-variants-viewer--fixed-height {
  min-height: 0;
  overflow: hidden;
}

.storytype-image-variants-viewer--fixed-height .storytype-image-variants-viewer__body {
  flex: 1 1 auto;
  min-height: 0;
}

.storytype-image-variants-viewer--fixed-height:not(.storytype-image-variants-viewer--focus-side)
  .storytype-image-variants-viewer__area {
  flex: 1 1 auto;
  min-height: 0;
}

.storytype-image-variants-viewer--fixed-height .storytype-image-variants-viewer__strips {
  flex: none;
}

.storytype-image-variants-viewer--fixed-height .storytype-image-variants-viewer__gallery {
  flex: 1 1 auto;
  min-height: 0;
  /* Set by the component from the number of variants: 2×2 with four of them. */
  grid-template-columns: repeat(
    var(--storytype-image-variants-viewer-gallery-columns, 2),
    minmax(0, 1fr)
  );
  grid-template-rows: repeat(
    var(--storytype-image-variants-viewer-gallery-rows, 2),
    minmax(0, 1fr)
  );
}

.storytype-image-variants-viewer--fixed-height .storytype-image-variants-viewer__cell {
  min-height: 0;
}

.storytype-image-variants-viewer--fixed-height .storytype-image-variants-viewer__cell-image {
  aspect-ratio: auto;
  flex: 1 1 auto;
  min-height: 0;
}

/* focus-side: the two strips stacked in the column to the right of the main image */
.storytype-image-variants-viewer--focus-side .storytype-image-variants-viewer__body {
  flex-direction: row;
}

.storytype-image-variants-viewer--focus-side .storytype-image-variants-viewer__area {
  /* driven by the HEIGHT (the window is the same as in focus; the image grows) */
  flex: 0 1 auto;
  height: 100%;
  width: auto;
  max-width: calc(100% - 180px); /* = the 168px column + the 12px gap */
  min-width: 0;
}

.storytype-image-variants-viewer--focus-side .storytype-image-variants-viewer__strips {
  flex: none;
  width: 168px;
  height: 100%;
  overflow: hidden;
}

/*
  The two strips share the height of the column. `1 1 auto` makes each one
  start from its own content and give way proportionally when it does not fit
  — instead of a fixed 50/50, which wastes room when one of them has few
  items. The `min-height: 0` frees the shrinking; the one that clips and
  scrolls inside is the track of the molecule, which needed the chain of
  `min-height: 0` too.
*/
.storytype-image-variants-viewer--focus-side .storytype-image-variants-viewer__strip {
  flex: 1 1 auto;
  min-height: 0;
}

/* gallery: every variant, large, in a grid (side by side when wide, a column when narrow) */
.storytype-image-variants-viewer__gallery {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 12px;
}

.storytype-image-variants-viewer__cell {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.storytype-image-variants-viewer__cell-image {
  display: block;
  position: relative;
  aspect-ratio: 3 / 2;
  border-radius: 8px;
  overflow: hidden;
  background: $background-deep;
}

.storytype-image-variants-viewer__cell-label {
  font-size: 11px;
  color: $text-muted;
  text-align: center;
}

/* immersive (and full screen): the image at 100%, the chrome in an auto-hide overlay */
.storytype-image-variants-viewer--immersive {
  padding: 0;
  gap: 0;
}

.storytype-image-variants-viewer--immersive .storytype-image-variants-viewer__area {
  /* flush with the root (padding 0): it uses the SAME radius — inherit does
     not do because the immediate parent is the body, which has no radius */
  border-radius: 12px; /* = the radius of the root */
  min-height: 320px;
  flex: 1;
}

.storytype-image-variants-viewer--immersive .storytype-image-variants-viewer__body {
  flex: 1;
  min-height: 0;
  gap: 0;
}

.storytype-image-variants-viewer__overlay {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 2;
  padding: 12px 16px;
  transition: opacity 0.25s ease;
}

header.storytype-image-variants-viewer__overlay {
  top: 0;
  background: linear-gradient(to bottom, $overlay-strong, transparent);
}

footer.storytype-image-variants-viewer__overlay {
  bottom: 0;
  background: linear-gradient(to top, $overlay-strong, transparent);
}

.storytype-image-variants-viewer__overlay--hidden {
  opacity: 0;
  pointer-events: none;
}

/* ─── Side arrows + short-lived label (immersive/full screen) ────────────── */

.storytype-image-variants-viewer__arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  appearance: none;
  border: none;
  width: 44px;
  height: 64px;
  border-radius: 8px;
  background: $overlay-light;
  color: $text-strong;
  font-size: 30px;
  line-height: 1;
  cursor: pointer;
  transition:
    opacity 0.25s ease,
    background 0.15s ease;
}

.storytype-image-variants-viewer__arrow:hover {
  background: $overlay-strong;
}

.storytype-image-variants-viewer__arrow--previous {
  left: 12px;
}

.storytype-image-variants-viewer__arrow--next {
  right: 12px;
}

.storytype-image-variants-viewer__ephemeral-label {
  position: absolute;
  left: 50%;
  bottom: 76px;
  transform: translateX(-50%);
  z-index: 2;
  padding: 4px 14px;
  border-radius: 999px;
  background: $overlay-medium;
  color: $text-strong;
  font-size: 13px;
  white-space: nowrap;
  pointer-events: none;
}

/* ─── Layout picker ────────────────────────────────────────────────────── */

.storytype-image-variants-viewer__layout-picker {
  display: flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid $border;
  border-radius: 6px;
}

.storytype-image-variants-viewer__layout {
  appearance: none;
  display: inline-flex;
  align-items: center;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: $text-muted;
  padding: 3px 6px;
  cursor: pointer;
}

.storytype-image-variants-viewer__layout:hover {
  color: $text-strong;
}

.storytype-image-variants-viewer__layout--selected {
  background: $accent-background;
  color: $text-strong;
}

.storytype-image-variants-viewer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* At a small width the header wraps into lines — it never overlaps */
  flex-wrap: wrap;
  gap: 8px 12px;
  min-width: 0;
}

.storytype-image-variants-viewer__titles {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.storytype-image-variants-viewer__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.storytype-image-variants-viewer__label {
  padding: 2px 10px;
  border-radius: 999px;
  background: $chip-background;
  color: $chip-text;
  font-family: monospace;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
  /* If room is still short, the chip truncates instead of overlapping its neighbours */
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.storytype-image-variants-viewer__counter,
.storytype-image-variants-viewer__tag {
  padding: 3px 10px;
  border-radius: 6px;
  background: $surface-subtle;
  color: $text-soft;
  font-size: 12px;
  white-space: nowrap;
}

.storytype-image-variants-viewer__counter {
  font-variant-numeric: tabular-nums;
}

.storytype-image-variants-viewer__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.storytype-image-variants-viewer__zoom-level {
  min-width: 48px;
  text-align: center;
  font-family: monospace;
  font-size: 12px;
  color: $text-muted;
  background: $surface-subtle;
  border-radius: 6px;
  padding: 3px 6px;
}

/* The actions of the header are icon only: the name lives in the aria-label
   and in the title, not on screen. */
.storytype-image-variants-viewer__restore,
.storytype-image-variants-viewer__copy,
.storytype-image-variants-viewer__fullscreen {
  appearance: none;
  display: inline-grid;
  place-items: center;
  inline-size: 28px;
  block-size: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: $text-muted;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}

.storytype-image-variants-viewer__restore:hover,
.storytype-image-variants-viewer__fullscreen:hover {
  background: $surface-subtle;
  color: $text-strong;
}

/* Copying is the most used action of the chrome, so it is not a ghost icon
   like its neighbours: it comes larger and in the accent colour. The feedback
   is the button itself too — the glyph becomes ✓ with a short pulse, without
   which the person clicks again thinking it did not take. */
.storytype-image-variants-viewer__copy {
  /* Much larger than the 28px of its neighbours: the difference has to read at
     a glance, and at 34px it still went unnoticed in a full chrome. */
  inline-size: 40px;
  block-size: 40px;
  font-size: 22px;
  color: $accent-text;
  background: $accent-background-subtle;
  transition:
    color 150ms ease,
    background-color 150ms ease;
}

.storytype-image-variants-viewer__copy:hover {
  background: $accent-background;
  color: $accent-text;
}

.storytype-image-variants-viewer__copy:focus-visible {
  outline: 2px solid $accent-ring;
  outline-offset: 1px;
}

.storytype-image-variants-viewer__copy:disabled {
  cursor: default;
}

.storytype-image-variants-viewer__copy--copied {
  color: $accent-text;
}

.storytype-image-variants-viewer__copy--copied > span {
  animation: storytype-image-variants-viewer-copied 320ms ease-out;
}

.storytype-image-variants-viewer__copy--error {
  color: $danger;
}

.storytype-image-variants-viewer__copy--error > span {
  animation: storytype-image-variants-viewer-copy-error 320ms ease-out;
}

@keyframes storytype-image-variants-viewer-copied {
  0% {
    opacity: 0;
    transform: scale(0.6);
  }
  60% {
    transform: scale(1.18);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes storytype-image-variants-viewer-copy-error {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-3px);
  }
  75% {
    transform: translateX(3px);
  }
}

/* Whoever asked for less motion gets only the change of colour and of glyph. */
@media (prefers-reduced-motion: reduce) {
  .storytype-image-variants-viewer__copy--copied > span,
  .storytype-image-variants-viewer__copy--error > span {
    animation: none;
  }
}

/* The live region exists for a screen reader; it takes no room in the layout. */
.storytype-image-variants-viewer__copy-status {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.storytype-image-variants-viewer__area {
  position: relative;
  min-height: 240px;
  border-radius: 8px;
  overflow: hidden;
  background: $background-deep;
}

/*
  The layers of the swap of pictures: absolute so that they coexist during the
  crossfade. The area already has a size of its own (aspect-ratio + the height
  of the body), so it does not depend on content in the flow.
*/
.storytype-image-variants-viewer__layer {
  position: absolute;
  inset: 0;
  transition: opacity 220ms ease; /* = SWAP_TRANSITION_MS */
}

/* The one that enters is born invisible and only shows when the atom says it loaded */
.storytype-image-variants-viewer__layer--hidden {
  opacity: 0;
}

/* The one that leaves fades on top, receiving no more events */
.storytype-image-variants-viewer-layer-leave-active {
  transition: opacity 220ms ease; /* = SWAP_TRANSITION_MS */
  pointer-events: none;
  z-index: 1;
}

.storytype-image-variants-viewer-layer-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .storytype-image-variants-viewer__layer,
  .storytype-image-variants-viewer-layer-leave-active {
    transition: none;
  }
}

/*
  The ring of the direct scroll as a layer of ITS OWN, above the layers of the
  picture: an `outline` with a negative offset stayed under the positioned
  <img> of the atom (and under the layer in transition, which has a z-index) —
  the border vanished where the picture touched it and only showed over the
  letterbox band.
*/
.storytype-image-variants-viewer__area--direct-scroll::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  border: 2px solid $accent-ring;
  border-radius: inherit;
  pointer-events: none;
}

/* The wrapper inside the slot of the strip: the filter of the variant is CSS,
   never a pixel processed again */
.storytype-image-variants-viewer__thumbnail-image {
  display: block;
  inline-size: 100%;
  block-size: 100%;
}

.storytype-image-variants-viewer__thumbnail-state {
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
  color: $text-muted;
}

.storytype-image-variants-viewer__state {
  position: absolute;
  inset: 0;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 16px;
  text-align: center;
  color: $text-muted;
  font-size: 13px;
}

.storytype-image-variants-viewer__state--block {
  position: static;
  min-block-size: 12rem;
}

.storytype-image-variants-viewer__editing {
  border-top: 1px solid $border;
}

/* The invitation while a file is dragged over: the whole component is the target */
.storytype-image-variants-viewer__drop {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: grid;
  place-items: center;
  border: 2px dashed $accent;
  border-radius: inherit;
  background: $overlay-medium;
  color: $text-strong;
  font-size: 16px;
  font-weight: 600;
  pointer-events: none;
}

.storytype-image-variants-viewer__filters {
  display: flex;
  align-items: center;
  gap: 8px;
  /*
    Without the wrap, the filters + the notice do not fit a narrow organism
    (the notice has `margin-left: auto`) and the text LEAKS out of the box —
    visible in a half-width field of a form, at about 340px.
  */
  flex-wrap: wrap;
}

.storytype-image-variants-viewer__filter {
  appearance: none;
  border: none;
  border-block-end: 2px solid transparent;
  border-radius: 0;
  background: transparent;
  color: $text-muted;
  font-size: 13px;
  padding: 6px 12px;
  cursor: pointer;
}

.storytype-image-variants-viewer__filter:hover {
  color: $text-strong;
}

.storytype-image-variants-viewer__filter--selected {
  border-block-end-color: $accent;
  color: $accent;
  font-weight: 600;
}

.storytype-image-variants-viewer__preserved {
  margin-left: auto;
  font-size: 11px;
  color: $text-subtle;
  font-style: italic;
}

.storytype-image-variants-viewer__defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}
</style>
