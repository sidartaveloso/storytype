<template>
  <section class="storytype-facet-list" :aria-labelledby="headingId">
    <h2 :id="headingId" class="storytype-facet-list__heading storytype-uc-heading">
      {{ heading }}
    </h2>
    <slot name="before" />
    <ul class="storytype-facet-list__entries" :class="`storytype-facet-list__entries--${layout}`">
      <li v-for="entry in entries" :key="entry.id">
        <button
          type="button"
          class="storytype-facet-list__entry"
          :class="{
            'storytype-facet-list__entry--selected': entry.id === selected,
            'storytype-facet-list__entry--empty': entry.count === 0,
          }"
          :aria-pressed="entry.id === selected"
          :title="entry.hint"
          :data-facet="entry.id"
          @click="emit('select', entry.id)"
        >
          <img
            v-if="layout === 'rows' && entry.image"
            class="storytype-facet-list__image"
            :src="entry.image"
            alt=""
          />
          <span
            v-else-if="layout === 'rows' && entry.detail"
            class="storytype-facet-list__image storytype-facet-list__image--initial"
            aria-hidden="true"
            >{{ entry.label.slice(0, 1) }}</span
          >
          <span class="storytype-facet-list__text">
            <span
              class="storytype-facet-list__label"
              :class="{ 'storytype-facet-list__label--code': entry.code }"
              >{{ entry.label }}</span
            >
            <span v-if="layout === 'rows' && entry.detail" class="storytype-facet-list__detail"
              >{{ entry.detail }}</span
            >
          </span>
          <span class="storytype-facet-list__count" :aria-label="countLabel?.(entry.count)"
            >{{ entry.count }}</span
          >
        </button>
      </li>
    </ul>
    <slot name="after" />
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { useId } from 'vue';
import type { FacetListEmits, FacetListProps } from './FacetList.types';

withDefaults(defineProps<FacetListProps>(), {
  selected: null,
  layout: 'rows',
  countLabel: undefined,
});

const emit = defineEmits<FacetListEmits>();
const headingId = `storytype-facet-list-${useId()}`;
</script>

<style scoped>
.storytype-facet-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
}

.storytype-facet-list__heading {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--storytype-uc-muted);
}

.storytype-facet-list__entries {
  display: flex;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-facet-list__entries--rows {
  flex-direction: column;
}

.storytype-facet-list__entries--chips {
  flex-wrap: wrap;
}

.storytype-facet-list__entry {
  box-sizing: border-box;
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
  min-height: 44px;
  padding: 6px 12px;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 10px;
}

.storytype-facet-list__entries--chips .storytype-facet-list__entry {
  width: auto;
  gap: 6px;
  padding: 6px 10px;
}

.storytype-facet-list__entry--empty {
  border-style: dashed;
  border-color: var(--storytype-uc-muted);
}

.storytype-facet-list__entry--selected {
  background: var(--storytype-uc-primary-soft);
  border-color: var(--storytype-uc-primary);
  border-style: solid;
}

.storytype-facet-list__entry:focus-visible {
  outline: 3px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-facet-list__image {
  flex: none;
  width: 36px;
  height: 36px;
  object-fit: cover;
  border: 1px solid var(--storytype-uc-line);
  border-radius: 50%;
}

.storytype-facet-list__image--initial {
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: var(--storytype-uc-muted);
  background: var(--storytype-uc-soft);
}

.storytype-facet-list__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.storytype-facet-list__label {
  font-weight: 600;
}

.storytype-facet-list__label--code {
  font-family: var(--storytype-uc-mono);
  font-size: 14px;
  font-weight: 700;
}

.storytype-facet-list__detail,
.storytype-facet-list__count {
  font-size: 13px;
  color: var(--storytype-uc-muted);
}
</style>
