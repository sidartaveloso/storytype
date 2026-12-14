<template>
  <details class="storytype-line-guide" :open="open" @toggle="onToggle">
    <summary class="storytype-line-guide__summary">{{ l.explanation }}</summary>
    <ol class="storytype-line-guide__stations">
      <li v-for="station in stations" :key="station.id">
        <strong>{{ `${station.label}.` }}</strong>{{ ` ${station.description}` }}
      </li>
    </ol>
    <ul class="storytype-line-guide__provenance">
      <li>{{ l.generatedOn(generatedAt) }}</li>
      <li v-for="(line, index) in provenance" :key="`provenance-${index}`">{{ line }}</li>
      <li v-for="badge in badges" :key="`badge-${badge.id}`">
        <strong>{{ `${badge.label}.` }}</strong>{{ ` ${badge.description}` }}
      </li>
      <li v-for="scenario in withOrigin" :key="`scenario-${scenario.id}`">
        <strong>{{ `${scenario.title}.` }}</strong>{{ ` ${scenario.origin}` }}
      </li>
      <li>
        <strong>{{ `${l.noPriorityTitle}.` }}</strong>{{ ` ${noPriority}` }}
      </li>
    </ul>
    <!-- biome-ignore format: the whitespace between the inline pieces shows -->
    <p v-if="glossary.length > 0" class="storytype-line-guide__glossary"><template v-for="(entry, index) in glossary" :key="entry.term">{{ index > 0 ? ' ' : '' }}<strong>{{ `${entry.term}:` }}</strong>{{ ` ${entry.meaning}` }}</template></p>
  </details>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { LineGuideProps } from './LineGuide.types';

const props = withDefaults(defineProps<LineGuideProps>(), { labels: undefined });

const open = defineModel<boolean>('open', { default: false });
const l = computed(() => useCaseLabels(props.labels));
const withOrigin = computed(() => props.scenarios.filter(scenario => scenario.origin));

const onToggle = (event: Event): void => {
  const now = (event.target as HTMLDetailsElement).open;
  if (now !== open.value) open.value = now;
};
</script>

<style scoped>
.storytype-line-guide {
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
}

.storytype-line-guide__summary {
  display: list-item;
  cursor: pointer;
  color: var(--storytype-uc-primary);
  font-weight: 600;
  font-size: 13px;
  margin-top: 8px;
}

.storytype-line-guide__summary:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-line-guide__stations {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 6px 26px;
  margin: 12px 0 0;
  padding-left: 22px;
}

.storytype-line-guide__stations li,
.storytype-line-guide__provenance li,
.storytype-line-guide__glossary {
  font-size: 13px;
  color: var(--storytype-uc-muted);
}

.storytype-line-guide__stations strong,
.storytype-line-guide__glossary strong {
  color: var(--storytype-uc-text);
}

.storytype-line-guide__provenance {
  margin: 8px 0 0;
  padding-left: 20px;
}

.storytype-line-guide__glossary {
  margin: 8px 0 0;
}
</style>
