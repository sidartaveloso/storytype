<template>
  <div class="storytype-document-cover">
    <p class="storytype-document-cover__top">
      <span>{{ texts.documentKind }}</span>
      <span v-if="record" class="storytype-document-cover__code">{{ record.identifier }}</span>
    </p>
    <div class="storytype-document-cover__head">
      <span
        class="storytype-document-cover__badge"
        :class="`storytype-document-cover__badge--${record ? record.status : 'draft'}`"
        data-document-status
        >{{ badge }}</span
      >
      <h2 class="storytype-document-cover__title storytype-uc-heading">{{ title }}</h2>
      <p v-if="lead" class="storytype-document-cover__lead">{{ lead }}</p>
    </div>
    <dl class="storytype-document-cover__fields">
      <div v-if="content" class="storytype-document-cover__field">
        <dt>{{ texts.content }}</dt>
        <dd>{{ content }}</dd>
      </div>
      <template v-if="record">
        <div class="storytype-document-cover__field">
          <dt>{{ texts.version }}</dt>
          <dd>{{ record.version }}</dd>
        </div>
        <div class="storytype-document-cover__field">
          <dt>{{ texts.registeredOn }}</dt>
          <dd>{{ dayOf(record.registeredAt) }}</dd>
        </div>
        <div class="storytype-document-cover__field">
          <dt>{{ texts.responsible }}</dt>
          <dd>{{ record.responsible }}</dd>
        </div>
        <div class="storytype-document-cover__field">
          <dt>{{ texts.identifier }}</dt>
          <dd class="storytype-document-cover__code">{{ record.identifier }}</dd>
        </div>
        <div class="storytype-document-cover__field">
          <dt>{{ texts.validationKey }}</dt>
          <dd class="storytype-document-cover__code">{{ record.validationKey }}</dd>
        </div>
      </template>
    </dl>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { dayOf, useCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader';
import type { DocumentCoverProps } from './DocumentCover.types';

const props = withDefaults(defineProps<DocumentCoverProps>(), {
  lead: undefined,
  content: undefined,
  record: undefined,
  labels: undefined,
});

const texts = computed(() => useCaseReaderLabels(props.labels));
const badge = computed(() => {
  if (!props.record) return texts.value.draft;
  return props.record.status === 'valid'
    ? texts.value.registered
    : texts.value.statuses[props.record.status];
});
</script>

<style scoped>
.storytype-document-cover {
  display: flex;
  flex-direction: column;
  gap: 48px;
  min-height: 620px;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
}

.storytype-document-cover__top {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin: 0;
  font-size: 13px;
  color: var(--storytype-uc-muted);
}

.storytype-document-cover__head {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 48px;
}

.storytype-document-cover__title {
  margin: 0;
  font-size: 44px;
  line-height: 1.1;
}

.storytype-document-cover__lead {
  max-width: 520px;
  margin: 0;
  font-size: 18px;
  line-height: 1.45;
  color: var(--storytype-uc-muted);
}

.storytype-document-cover__fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
  margin: 0;
}

.storytype-document-cover__field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.storytype-document-cover__field--wide {
  grid-column: 1 / -1;
}

.storytype-document-cover__field dt {
  font-size: 12px;
  color: var(--storytype-uc-muted);
}

.storytype-document-cover__field dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.storytype-document-cover__code {
  font-family: var(--storytype-uc-mono);
  word-break: break-all;
}

.storytype-document-cover__badge {
  align-self: flex-start;
  padding: 3px 12px;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid;
  border-radius: 999px;
}

.storytype-document-cover__badge--valid {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-done-soft);
  border-color: var(--storytype-uc-done);
}

.storytype-document-cover__badge--superseded,
.storytype-document-cover__badge--draft {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-ongoing-soft);
  border-color: var(--storytype-uc-ongoing);
  border-style: dashed;
}

.storytype-document-cover__badge--revoked {
  color: var(--storytype-uc-surface);
  background: var(--storytype-uc-alert);
  border-color: var(--storytype-uc-alert);
}
</style>
