import { computed, toValue } from 'vue';
import { processImage } from '../../utils/image-crop';
import type { UseImageCropOptions, UseImageCropReturn } from './use-image-crop.types';

/**
 * Vue 3 composable that wraps `processImage` reactively.
 *
 * Every parameter takes a plain value, a `ref` or a `computed`, and the result
 * is computed again whenever an input changes.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { ref } from 'vue'
 * import { useImageCrop } from '@storytype/components'
 *
 * const focalPoint = ref({ x: 400, y: 200, radius: 60 })
 * const canvas     = ref({ width: 800, height: 600 })
 *
 * const crop = useImageCrop({
 *   image:      { x: 0, y: 0, width: 1920, height: 1080 },
 *   focalPoint,
 *   padding:    24,
 *   canvas,
 *   fit:        'cover',
 * })
 * </script>
 * ```
 */
export function useImageCrop(options: UseImageCropOptions): UseImageCropReturn {
  const result = computed(() => {
    const image = toValue(options.image);
    const focalPoint = toValue(options.focalPoint);
    const padding = toValue(options.padding);
    const canvas = toValue(options.canvas);
    const fit = toValue(options.fit);

    // Guards against inputs not resolved yet (e.g. a canvas that comes from a ResizeObserver)
    if (!image || !focalPoint || padding == null || !canvas || !fit) return null;

    return processImage({
      image,
      focalPoint,
      padding,
      canvas,
      fit,
      viewportSource: toValue(options.viewportSource) ?? undefined,
      background: toValue(options.background) ?? 'transparent',
    });
  });

  // ─── Individual derived fields ───────────────────────────────────────────
  // Exposed one by one so a template reads them cleanly, without writing
  // result.value?.cropRegion everywhere.

  const focusArea = computed(() => result.value?.focusArea ?? null);
  const usableFocusArea = computed(() => result.value?.usableFocusArea ?? null);
  const cropRegion = computed(() => result.value?.cropRegion ?? null);
  const renderTransform = computed(() => result.value?.renderTransform ?? null);
  const viewportSource = computed(() => result.value?.viewportSource ?? null);
  const background = computed(() => result.value?.background ?? null);
  const isReady = computed(() => result.value !== null);

  return {
    get result() {
      return result.value;
    },
    get focusArea() {
      return focusArea.value;
    },
    get usableFocusArea() {
      return usableFocusArea.value;
    },
    get cropRegion() {
      return cropRegion.value;
    },
    get renderTransform() {
      return renderTransform.value;
    },
    get viewportSource() {
      return viewportSource.value;
    },
    get background() {
      return background.value;
    },
    get isReady() {
      return isReady.value;
    },
  };
}
