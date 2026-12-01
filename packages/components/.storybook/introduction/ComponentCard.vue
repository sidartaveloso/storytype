<template>
  <article class="component-card">
    <header class="component-card__header">
      <h4 class="component-card__name">
        <a :href="storyHref(entry)" target="_top">{{ entry.name }}</a>
      </h4>
      <a class="component-card__docs" :href="docsHref(entry)" target="_top">Docs</a>
    </header>

    <div v-if="entry.mode === 'note'" class="component-card__note">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path
          d="M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <p>{{ entry.note }}</p>
    </div>
    <div v-else ref="strip" class="component-card__strip">
      <MiniFrame
        v-for="breakpoint in BREAKPOINTS"
        :key="breakpoint.width"
        :name="entry.name"
        :width="breakpoint.width"
        :label="breakpoint.name"
        :scale="scale"
        :mode="entry.mode === 'frame' ? 'frame' : 'live'"
        :component="component"
        :frame-src="storyFrameSrc(entry)"
      />
    </div>

    <ul
      v-if="entry.mode !== 'note'"
      class="component-card__traits"
      aria-label="What you can change"
    >
      <li
        v-if="customization.cssProperties.length > 0"
        :title="customization.cssProperties.join(', ')"
      >
        {{ customization.cssProperties.length }}
        CSS
        {{ customization.cssProperties.length === 1 ? 'property' : 'properties' }}
      </li>
      <li v-if="customization.quasarBrand">Quasar brand colour</li>
      <li v-if="customization.colorProps.length > 0" :title="customization.colorProps.join(', ')">
        Colour props
      </li>
      <li v-if="customization.textProps.length > 0" :title="customization.textProps.join(', ')">
        Texts via props
      </li>
      <li v-if="fixed" class="component-card__trait--fixed">Fixed look</li>
    </ul>
  </article>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { BREAKPOINTS, stripScale } from './catalog';
import type { CatalogEntry } from './catalog.types';
import MiniFrame from './MiniFrame.vue';
import { customizationFor, docsHref, storyComponent, storyFrameSrc, storyHref } from './showcase';

/** The gap between the miniatures, in px. */
const GAP = 10;

const props = defineProps<{ entry: CatalogEntry }>();

/*
 * One scale for every width, so the miniatures keep their sizes relative to
 * each other, chosen so the three fill the card.
 */
const strip = ref<HTMLElement>();
const scale = ref(0.18);
let observer: ResizeObserver | undefined;
const fitToCard = () => {
  if (strip.value) scale.value = stripScale(strip.value.clientWidth, BREAKPOINTS, GAP);
};
onMounted(() => {
  fitToCard();
  if (typeof ResizeObserver !== 'undefined' && strip.value) {
    // Applied on the next frame: a change of size inside the callback would loop.
    observer = new ResizeObserver(() => requestAnimationFrame(fitToCard));
    observer.observe(strip.value);
  }
});
onBeforeUnmount(() => observer?.disconnect());

const component = computed(() => storyComponent(props.entry));
const customization = computed(() => customizationFor(props.entry));
const fixed = computed(() => {
  const c = customization.value;
  return (
    c.cssProperties.length === 0 &&
    !c.quasarBrand &&
    c.colorProps.length === 0 &&
    c.textProps.length === 0
  );
});
</script>

<style scoped lang="scss">
.component-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 18px 16px;
  border: 1px solid #e3e6ef;
  border-radius: 16px;
  background: linear-gradient(180deg, #ffffff 0%, #f8f9fc 100%);
  transition:
    box-shadow 160ms ease,
    transform 160ms ease,
    border-color 160ms ease;

  &:hover,
  &:focus-within {
    border-color: #c7cdf0;
    box-shadow: 0 12px 28px -12px rgba(44, 63, 145, 0.35);
    transform: translateY(-2px);
  }

  &__header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }

  &__name {
    margin: 0;
    font: 650 17px/1.2 system-ui, -apple-system, 'Segoe UI', sans-serif;
    letter-spacing: -0.01em;

    a {
      color: #111827;
      text-decoration: none;

      /* The whole card opens the stories. */
      &::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: 16px;
      }

      &:focus-visible {
        outline: none;
      }
    }
  }

  &:has(&__name a:focus-visible) {
    outline: 3px solid #2c3f91;
    outline-offset: 2px;
  }

  &__docs {
    position: relative;
    z-index: 1;
    font: 600 12px/1 system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #2c3f91;
    text-decoration: none;
    padding: 6px 10px;
    border-radius: 999px;
    background: #eef0fb;

    &:hover {
      background: #e1e5f8;
    }
  }

  &__strip {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    min-width: 0;
  }

  &__note {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 112px;
    padding: 14px 16px;
    border: 1px dashed #c7cdf0;
    border-radius: 10px;
    color: #39415a;
    background: #f5f6fd;

    svg {
      flex-shrink: 0;
      color: #2c3f91;
    }

    p {
      margin: 0;
      font: 400 13px/1.45 system-ui, -apple-system, 'Segoe UI', sans-serif;
    }
  }

  &__traits {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      padding: 4px 9px;
      border-radius: 999px;
      font: 500 11.5px/1.2 system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: #1f6f4a;
      background: #e8f6ee;
    }
  }

  &__trait--fixed {
    color: #5b6478 !important;
    background: #eef0f4 !important;
  }

  position: relative;
}

@media (prefers-reduced-motion: reduce) {
  .component-card {
    transition: none;

    &:hover,
    &:focus-within {
      transform: none;
    }
  }
}
</style>
