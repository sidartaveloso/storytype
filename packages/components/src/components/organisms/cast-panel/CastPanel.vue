<template>
  <section :id="id" class="storytype-cast-panel" :aria-labelledby="titleId">
    <h2 :id="titleId" class="storytype-cast-panel__title storytype-uc-heading">
      {{ text.castTitle }}
    </h2>
    <p class="storytype-cast-panel__lead">{{ text.castLead }}</p>
    <div v-if="allPending.length > 0" class="storytype-cast-panel__pending" role="note">
      <h3 class="storytype-uc-heading">{{ text.castPending }}</h3>
      <ul>
        <li v-for="(entry, position) in allPending" :key="`${entry.kind}-${position}`">
          <strong>{{ entry.prism ? `${entry.label} (${entry.prism})` : entry.label }}:</strong>
          {{ ' ' }}
          <template v-for="(item, index) in entry.items" :key="index"
            ><template v-if="index > 0">, </template
            ><a v-if="item.story" :href="`#${item.story}`">{{ item.label }}</a
            ><template v-else>{{ item.label }}</template></template
          >
        </li>
      </ul>
    </div>
    <p v-else class="storytype-cast-panel__note">{{ text.castComplete }}</p>
    <ul class="storytype-cast-panel__cast">
      <CastCard
        v-for="member in cast.members"
        :key="member.id"
        :member="member"
        :story-titles="storyTitles"
        :total-stories="stories.length"
        :lit="litMember === member.id"
        :labels="labels"
        @enter="emit('enter', $event)"
        @leave="emit('leave', $event)"
        @go="emit('go', $event)"
      >
        <template v-if="$slots.appearance" #appearance="slotProps">
          <slot name="appearance" v-bind="slotProps" />
        </template>
      </CastCard>
    </ul>
    <p v-if="credited.length > 0" class="storytype-cast-panel__note storytype-cast-panel__credits">
      <strong>{{ text.portraits }}</strong>{{ ' ' }}
      <template v-for="(entry, index) in credited" :key="entry.id"
        ><template v-if="index > 0">; </template
        ><a v-if="entry.source" :href="entry.source" target="_blank" rel="noopener"
          >{{ entry.text }}</a
        ><template v-else>{{ entry.text }}</template></template
      >.
    </p>
  </section>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import CastCard from '../../molecules/cast-card/CastCard.vue';
import type { CastPanelEmits, CastPanelProps } from './CastPanel.types';

const props = withDefaults(defineProps<CastPanelProps>(), {
  pending: () => [],
  litMember: null,
  labels: undefined,
  id: 'cast',
});

const emit = defineEmits<CastPanelEmits>();

const titleId = `storytype-cast-panel-${useId()}`;

const text = computed(() => useCaseLabels(props.labels));

const allPending = computed(() => [...props.cast.pending, ...props.pending]);

const storyTitles = computed(() =>
  Object.fromEntries(props.stories.map(story => [story.id, story.title]))
);

/** `Name, by Author (License)`, for every character whose portrait has an author. */
const credited = computed(() =>
  props.cast.members
    .filter(member => member.portrait?.author)
    .map(member => {
      const portrait = member.portrait;
      const license = portrait?.license ? ` (${portrait.license})` : '';
      return {
        id: member.id,
        text: `${member.name}, ${text.value.by(portrait?.author ?? '')}${license}`,
        source: portrait?.source,
      };
    })
);
</script>

<style scoped>
.storytype-cast-panel {
  box-sizing: border-box;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
  padding: 16px;
  margin-top: 16px;
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-cast-panel p,
.storytype-cast-panel h3 {
  margin: 0;
}

.storytype-cast-panel__title {
  font-size: 21px;
  margin: 0 0 4px;
}

.storytype-cast-panel__lead {
  color: var(--storytype-uc-muted);
  max-width: 78ch;
}

.storytype-cast-panel__pending {
  margin-top: 10px;
  padding: 10px 14px;
  border: 2px solid var(--storytype-uc-alert);
  border-radius: 10px;
  background: var(--storytype-uc-soft);
}

.storytype-cast-panel__pending h3 {
  font-size: 16px;
  color: var(--storytype-uc-alert);
  margin-bottom: 4px;
}

.storytype-cast-panel__pending ul {
  margin: 0;
  padding-left: 20px;
}

.storytype-cast-panel a {
  color: var(--storytype-uc-primary);
}

.storytype-cast-panel a:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-cast-panel__note {
  color: var(--storytype-uc-muted);
  font-size: 13px;
}

.storytype-cast-panel__cast {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 10px;
}

.storytype-cast-panel__credits {
  margin-top: 10px;
}
</style>
