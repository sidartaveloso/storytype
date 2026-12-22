<template>
  <section class="storytype-cast-map" :aria-labelledby="titleId">
    <h2 :id="titleId" class="storytype-cast-map__title storytype-uc-heading">
      {{ texts.castMap }}
    </h2>
    <p class="storytype-cast-map__lead">{{ texts.castMapLead }}</p>
    <div v-for="(line, lineIndex) in lines" :key="lineIndex" class="storytype-cast-map__line">
      <ol class="storytype-cast-map__stops">
        <li
          v-for="(stop, stopIndex) in line.stops"
          :key="stopIndex"
          class="storytype-cast-map__step"
        >
          <span v-if="stopIndex > 0" class="storytype-cast-map__link">
            <span class="storytype-cast-map__verb">{{ line.links[stopIndex - 1] }}</span>
            <svg class="storytype-cast-map__arrow" viewBox="0 0 48 12" aria-hidden="true">
              <path d="M0 6h44M38 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2" />
            </svg>
          </span>
          <div class="storytype-cast-map__stop">
            <div
              v-if="stop.kind === 'system'"
              class="storytype-cast-map__system"
              data-stop="system"
            >
              <span class="storytype-cast-map__name">{{ map.system.name }}</span>
              <span class="storytype-cast-map__detail">{{ texts.system }}</span>
              <span class="storytype-cast-map__detail">{{ map.system.role }}</span>
            </div>
            <button
              v-else
              type="button"
              class="storytype-cast-map__member"
              :class="{ 'storytype-cast-map__member--selected': stop.member.id === selected }"
              :aria-pressed="stop.member.id === selected"
              :data-stop="stop.member.id"
              @click="emit('select', stop.member.id)"
            >
              <img v-if="stop.image" class="storytype-cast-map__avatar" :src="stop.image" alt="" />
              <span v-else class="storytype-cast-map__avatar" aria-hidden="true"
                >{{ stop.member.name.slice(0, 1) }}</span
              >
              <span class="storytype-cast-map__who">
                <span class="storytype-cast-map__name">{{ stop.member.name }}</span>
                <span v-if="stop.member.actor" class="storytype-cast-map__detail"
                  >{{ stop.member.actor }}</span
                >
                <span class="storytype-cast-map__detail"
                  >{{ texts.castMapStories(counts[stop.member.id] ?? stop.member.stories.length) }}</span
                >
              </span>
            </button>
          </div>
        </li>
      </ol>
      <p v-if="line.note" class="storytype-cast-map__note">{{ line.note }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { castImageOf, useCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader';
import type { CastMember } from '../../../utils/use-case-view/use-case-view.types';
import type { CastMapEmits, CastMapProps } from './CastMap.types';

type Stop =
  | { readonly kind: 'system' }
  | { readonly kind: 'member'; readonly member: CastMember; readonly image: string | undefined };

const props = withDefaults(defineProps<CastMapProps>(), {
  counts: () => ({}),
  selected: null,
  labels: undefined,
});

const emit = defineEmits<CastMapEmits>();
const titleId = `storytype-cast-map-${useId()}`;
const texts = computed(() => useCaseReaderLabels(props.labels));
const memberById = computed(() => new Map(props.members.map(member => [member.id, member])));

/** A stop whose character is unknown drops out, with the link that led to it. */
const lines = computed(() =>
  props.map.lines.map(line => {
    const stops: Stop[] = [];
    const links: string[] = [];
    line.nodes.forEach((node, index) => {
      const member = node.kind === 'member' ? memberById.value.get(node.member) : undefined;
      if (node.kind === 'member' && !member) return;
      if (stops.length > 0) links.push(line.links[index - 1] ?? '');
      stops.push(
        member
          ? { kind: 'member', member, image: castImageOf(member, 'avatar') }
          : { kind: 'system' }
      );
    });
    return { stops, links, note: line.note };
  })
);
</script>

<style scoped>
.storytype-cast-map {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 16px;
}

.storytype-cast-map__title {
  margin: 0;
  font-size: 18px;
}

.storytype-cast-map__lead {
  margin: -10px 0 0;
  font-size: 14px;
  line-height: 1.4;
  color: var(--storytype-uc-muted);
}

.storytype-cast-map__line {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.storytype-cast-map__stops {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-cast-map__step {
  display: flex;
  flex: 1 1 auto;
  gap: 8px;
  align-items: center;
  max-width: 380px;
}

.storytype-cast-map__stop {
  flex: 1 0 150px;
  min-width: 0;
}

.storytype-cast-map__link {
  display: flex;
  flex: 0 0 96px;
  flex-direction: column;
  gap: 2px;
  align-items: center;
  color: var(--storytype-uc-muted);
  text-align: center;
}

.storytype-cast-map__verb {
  font-size: 12px;
  line-height: 1.25;
}

.storytype-cast-map__arrow {
  width: 48px;
  height: 12px;
}

.storytype-cast-map__member,
.storytype-cast-map__system {
  box-sizing: border-box;
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
  min-height: 84px;
  padding: 10px 12px;
  font: inherit;
  color: inherit;
  text-align: left;
  border-radius: 12px;
}

.storytype-cast-map__member {
  cursor: pointer;
  background: var(--storytype-uc-surface);
  border: 2px solid var(--storytype-uc-line);
}

.storytype-cast-map__member--selected {
  background: var(--storytype-uc-primary-soft);
  border-color: var(--storytype-uc-primary);
}

.storytype-cast-map__member:focus-visible {
  outline: 3px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-cast-map__system {
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;
  justify-content: center;
  background: var(--storytype-uc-ongoing-soft);
  border: 2px solid var(--storytype-uc-ongoing);
}

.storytype-cast-map__avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  object-fit: cover;
  font-weight: 700;
  color: var(--storytype-uc-muted);
  background: var(--storytype-uc-soft);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 50%;
}

.storytype-cast-map__who {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.storytype-cast-map__name {
  font-size: 16px;
  font-weight: 700;
}

.storytype-cast-map__detail {
  font-size: 13px;
  line-height: 1.3;
  color: var(--storytype-uc-muted);
}

.storytype-cast-map__system .storytype-cast-map__detail {
  color: var(--storytype-uc-text);
}

.storytype-cast-map__note {
  margin: 0;
  padding: 10px 12px;
  font-size: 14px;
  line-height: 1.45;
  background: var(--storytype-uc-background);
  border-radius: 12px;
}
</style>
