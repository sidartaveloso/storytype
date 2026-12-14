<template>
  <nav class="storytype-reader-navigation" :aria-label="text.navigation">
    <slot name="before" />
    <p v-if="heading" class="storytype-reader-navigation__heading">{{ heading }}</p>
    <ol ref="list" class="storytype-reader-navigation__list">
      <li v-for="(item, index) in items" :key="item.id" :data-reader-navigation-item="item.id">
        <button
          type="button"
          class="storytype-reader-navigation__item"
          :class="{ 'storytype-reader-navigation__item--current': item.id === current }"
          :aria-current="item.id === current ? 'location' : undefined"
          @click="emit('select', item.id)"
        >
          <span
            v-if="numberOf(item, index) !== undefined"
            class="storytype-reader-navigation__number"
            aria-hidden="true"
            >{{ numberOf(item, index) }}</span
          >
          <span class="storytype-reader-navigation__text">
            <slot name="item" :item="item" :index="index" :current="item.id === current">
              <span class="storytype-reader-navigation__title">{{ item.title }}</span>
              <span v-if="item.subtitle" class="storytype-reader-navigation__subtitle"
                >{{ item.subtitle }}</span
              >
            </slot>
          </span>
        </button>
      </li>
    </ol>
    <slot name="after" />
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import {
  DEFAULT_READER_NAVIGATION_LABELS,
  type ReaderItem,
  type ReaderNavigationEmits,
  type ReaderNavigationLabels,
  type ReaderNavigationProps,
} from './ReaderNavigation.types';

const props = withDefaults(defineProps<ReaderNavigationProps>(), {
  current: undefined,
  heading: undefined,
  labels: () => ({}),
});
const emit = defineEmits<ReaderNavigationEmits>();
const list = ref<HTMLOListElement>();

const text = computed(
  (): ReaderNavigationLabels => ({ ...DEFAULT_READER_NAVIGATION_LABELS, ...props.labels })
);

function numberOf(item: ReaderItem, index: number): string | number | undefined {
  if (item.number === false) return undefined;
  return item.number ?? index + 1;
}

/** Keeps the current item in view inside whatever scrolls the list, without moving the page. */
function keepCurrentInView(): void {
  const id = props.current;
  if (!id || !list.value) return;
  const row = list.value.querySelector<HTMLElement>(
    `[data-reader-navigation-item="${CSS.escape(id)}"]`
  );
  const box = scrollerOf(list.value);
  if (!row || !box) return;
  const rowBox = row.getBoundingClientRect();
  const area = box.getBoundingClientRect();
  if (rowBox.top >= area.top && rowBox.bottom <= area.bottom) return;
  box.scrollTop += rowBox.top - area.top - (area.height - rowBox.height) / 2;
}

function scrollerOf(element: HTMLElement): HTMLElement | undefined {
  let node = element.parentElement;
  while (node && node !== document.body) {
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) {
      return node;
    }
    node = node.parentElement;
  }
  return undefined;
}

watch(
  () => props.current,
  () => nextTick(keepCurrentInView)
);
onMounted(keepCurrentInView);
</script>

<style scoped lang="scss">
.storytype-reader-navigation {
  display: grid;
  gap: 12px;
  font-size: 0.9375rem;

  &__heading {
    margin: 8px 10px 0;
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--storytype-reader-navigation-heading-color, #4b5468);
  }

  &__list {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    padding: 10px;
    border: 0;
    border-radius: 10px;
    background: none;
    font: inherit;
    text-align: left;
    color: var(--storytype-reader-navigation-color, #1f2937);
    cursor: pointer;

    &:hover {
      background: var(--storytype-reader-navigation-hover, rgba(37, 99, 235, 0.06));
    }

    &:focus-visible {
      outline: 2px solid var(--storytype-reader-navigation-accent, #2563eb);
      outline-offset: -2px;
    }

    &--current {
      background: var(--storytype-reader-navigation-current-background, rgba(37, 99, 235, 0.1));
      font-weight: 600;
    }
  }

  &__number {
    flex: none;
    display: inline-grid;
    place-items: center;
    min-width: 26px;
    height: 26px;
    padding: 0 6px;
    border-radius: 999px;
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--storytype-reader-navigation-number-color, #ffffff);
    background: var(--storytype-reader-navigation-accent, #2563eb);
  }

  &__text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  &__title {
    line-height: 1.3;
  }

  &__subtitle {
    font-size: 0.8125rem;
    font-weight: 400;
    line-height: 1.3;
    color: var(--storytype-reader-navigation-subtitle-color, #4b5468);
  }
}
</style>
