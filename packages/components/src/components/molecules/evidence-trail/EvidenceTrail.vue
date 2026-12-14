<template>
  <Teleport :to="teleportTo ?? 'body'" :disabled="teleportTo === null">
    <section
      ref="root"
      class="storytype-evidence-trail"
      :class="{ 'storytype-evidence-trail--compact': layout.compact }"
      :aria-labelledby="titleId"
      :hidden="!visible"
      :style="{ left: `${layout.left}px`, width: `${layout.width}px`, top: `${top}px` }"
      @mouseenter="emit('enter')"
      @mouseleave="emit('leave')"
    >
      <p :id="titleId" class="storytype-evidence-trail__title">{{ title }}</p>
      <div
        class="storytype-evidence-trail__line"
        :class="{ 'storytype-evidence-trail__line--grid': layout.compact }"
        :style="layout.lineStyle"
      >
        <template v-for="station in stations" :key="station.position">
          <button
            v-if="station.evidence"
            type="button"
            class="storytype-evidence-trail__capture"
            :style="station.style"
            :aria-label="text.openCapture(station.position, station.evidence.label, station.evidence.caption)"
            @click="emit('open', station.evidence.station)"
          >
            <span class="storytype-evidence-trail__picture">
              <FocalImage
                class="storytype-evidence-trail__image"
                :image="station.evidence.src"
                :focal-point="station.evidence.focalPoint"
                fit="cover"
                width="100%"
                height="100%"
                lazy
                disable-loading-effect
              />
            </span>
            <span class="storytype-evidence-trail__number">{{ station.position }}</span
            ><span class="storytype-evidence-trail__caption">{{ station.evidence.caption }}</span>
          </button>
          <div v-else class="storytype-evidence-trail__capture" :style="station.style">
            <span class="storytype-evidence-trail__empty">{{ text.evidenceEmpty }}</span
            ><span class="storytype-evidence-trail__number">{{ station.position }}</span>
          </div>
        </template>
      </div>
    </section>
  </Teleport>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, onMounted, ref, useId, watch } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import FocalImage from '../../atoms/focal-image/FocalImage.vue';
import type { EvidenceTrailEmits, EvidenceTrailProps } from './EvidenceTrail.types';

const props = withDefaults(defineProps<EvidenceTrailProps>(), {
  moment: undefined,
  labels: undefined,
  compactThreshold: 110,
  compactWidth: 128,
  maxWidth: 220,
  teleportTo: 'body',
});

const emit = defineEmits<EvidenceTrailEmits>();

const root = ref<HTMLElement | null>(null);
const titleId = `storytype-evidence-trail-${useId()}`;
const text = computed(() => useCaseLabels(props.labels));

/** The moment as the sentence reads it: without the final full stop, in lower case. */
const title = computed(() =>
  text.value.evidenceTrail(props.storyId, (props.moment ?? '').replace(/\.$/, '').toLowerCase())
);

/** Where the trail goes and how wide each capture is, from the station markers. */
const layout = computed(() => {
  const centers = props.centers;
  const first = centers[0] ?? 0;
  const last = centers[centers.length - 1] ?? first;
  const step = centers.length > 1 ? (centers[1] ?? first) - first : 200;
  // With little room between the stations the trail stops following the
  // markers and becomes a grid of fixed-size captures, inside the card.
  const compact = step - 10 < props.compactThreshold;
  const width = compact ? props.compactWidth : Math.min(props.maxWidth, step - 14);
  const pictureHeight = (width * 9) / 16;
  const viewportWidth =
    typeof window === 'undefined' ? Number.POSITIVE_INFINITY : window.innerWidth;
  const left = compact ? Math.max(8, props.container.left) : first - width / 2 - 12;
  return {
    compact,
    width: compact
      ? Math.min(viewportWidth - left - 8, props.container.width)
      : last - first + width + 24,
    left,
    captureWidth: width,
    lineStyle: {
      '--storytype-evidence-trail-width': `${width}px`,
      '--storytype-evidence-trail-picture-height': `${pictureHeight}px`,
      '--storytype-evidence-trail-height': `${pictureHeight + 48}px`,
      '--storytype-evidence-trail-from': `${first - left}px`,
      '--storytype-evidence-trail-to': `${last - first}px`,
    },
  };
});

const stations = computed(() => {
  const byStation = new Map(props.evidences.map(evidence => [evidence.station, evidence]));
  const { compact, left, captureWidth } = layout.value;
  return Array.from({ length: props.stationCount }, (_, index) => {
    const center = props.centers[index] ?? 0;
    return {
      position: index + 1,
      evidence: byStation.get(index + 1),
      style: compact ? undefined : { left: `${center - left - captureWidth / 2}px` },
    };
  });
});

const top = ref(0);

/** Right above the story row, overlapping it by 2px, or below it when there is no room. */
const place = () => {
  const element = root.value;
  if (!element || !props.visible) return;
  const height = element.offsetHeight;
  const above = props.row.top - height + 2;
  top.value = above > 8 ? above : Math.min(window.innerHeight - height - 8, props.row.bottom - 2);
};

onMounted(place);
watch(
  () => [props.visible, props.row, props.centers, props.container, props.evidences, props.storyId],
  place,
  {
    flush: 'post',
  }
);
</script>

<style scoped>
.storytype-evidence-trail {
  position: fixed;
  z-index: 50;
  box-sizing: border-box;
  pointer-events: auto;
  background: var(--storytype-uc-background);
  border: 1px solid var(--storytype-evidence-trail-border, #d0d7de);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  padding: 10px 0 8px;
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-evidence-trail[hidden] {
  display: none;
}

.storytype-evidence-trail__title {
  margin: 0 14px 8px;
  font-size: 13px;
  color: var(--storytype-uc-muted);
}

.storytype-evidence-trail--compact .storytype-evidence-trail__title {
  font-size: 12px;
}

.storytype-evidence-trail__line {
  position: relative;
  height: var(--storytype-evidence-trail-height);
}

.storytype-evidence-trail__line::before {
  content: '';
  position: absolute;
  left: var(--storytype-evidence-trail-from);
  width: var(--storytype-evidence-trail-to);
  top: calc(var(--storytype-evidence-trail-picture-height) / 2);
  border-top: 4px solid var(--storytype-uc-evidence);
}

.storytype-evidence-trail__capture {
  position: absolute;
  top: 0;
  width: var(--storytype-evidence-trail-width);
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
  text-align: left;
  font: inherit;
  color: inherit;
}

.storytype-evidence-trail__picture,
.storytype-evidence-trail__empty {
  box-sizing: border-box;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  border: 2px solid var(--storytype-uc-evidence);
  background: #000;
}

/* The box of the picture has the size; the image fills it and is cropped around what matters. */
.storytype-evidence-trail__picture {
  position: relative;
  overflow: hidden;
}

.storytype-evidence-trail__picture > .storytype-evidence-trail__image {
  position: absolute;
  inset: 0;
}

.storytype-evidence-trail__empty {
  border-style: dashed;
  border-color: var(--storytype-evidence-trail-border, #d0d7de);
  background: var(--storytype-uc-background);
  display: grid;
  place-items: center;
  font-size: 12px;
  color: var(--storytype-uc-muted);
}

.storytype-evidence-trail__number {
  position: absolute;
  top: -8px;
  left: -8px;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--storytype-uc-evidence);
  color: #fff;
  font: 700 12px system-ui;
}

.storytype-evidence-trail__caption {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--storytype-uc-muted);
}

.storytype-evidence-trail__line--grid {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px 14px;
  height: auto;
  padding: 4px 14px 0;
}

.storytype-evidence-trail__line--grid::before {
  display: none;
}

.storytype-evidence-trail__line--grid .storytype-evidence-trail__capture {
  position: relative;
  top: auto;
}

.storytype-evidence-trail__capture:focus-visible .storytype-evidence-trail__picture {
  outline: 3px solid var(--storytype-evidence-trail-focus, #6941c6);
  outline-offset: 2px;
}

@media (hover: none) {
  .storytype-evidence-trail {
    display: none;
  }
}
</style>
