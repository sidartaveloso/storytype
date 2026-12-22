<template>
  <div class="storytype-document-authenticity">
    <p class="storytype-document-authenticity__kicker">{{ texts.verifiable }}</p>
    <h2 class="storytype-document-authenticity__title storytype-uc-heading">
      {{ texts.authenticity }}
    </h2>
    <p class="storytype-document-authenticity__lead">{{ texts.authenticityLead }}</p>
    <div class="storytype-document-authenticity__body">
      <figure
        v-if="$slots.code || record.validationCode"
        class="storytype-document-authenticity__code-box"
      >
        <slot name="code" :record="record">
          <img
            class="storytype-document-authenticity__image"
            :src="record.validationCode"
            :alt="texts.validationCode"
          />
        </slot>
        <figcaption>{{ texts.validationCodeHint }}</figcaption>
      </figure>
      <dl class="storytype-document-authenticity__fields">
        <div class="storytype-document-authenticity__field">
          <dt>{{ texts.validationKey }}</dt>
          <dd class="storytype-document-authenticity__code">{{ record.validationKey }}</dd>
        </div>
        <div class="storytype-document-authenticity__field">
          <dt>{{ texts.status }}</dt>
          <dd>
            <span
              class="storytype-document-authenticity__badge"
              :class="`storytype-document-authenticity__badge--${record.status}`"
              data-document-status
              >{{ texts.statuses[record.status] }}</span
            >
          </dd>
        </div>
        <div class="storytype-document-authenticity__field">
          <dt>{{ texts.identifier }}</dt>
          <dd class="storytype-document-authenticity__code">{{ record.identifier }}</dd>
        </div>
        <div class="storytype-document-authenticity__field">
          <dt>{{ texts.registeredOn }}</dt>
          <dd>{{ dayOf(record.registeredAt) }}</dd>
        </div>
        <div class="storytype-document-authenticity__field">
          <dt>{{ texts.version }}</dt>
          <dd>{{ record.version }}</dd>
        </div>
        <div v-if="content" class="storytype-document-authenticity__field">
          <dt>{{ texts.content }}</dt>
          <dd>{{ content }}</dd>
        </div>
        <div
          v-if="record.integrity"
          class="storytype-document-authenticity__field storytype-document-authenticity__field--wide"
        >
          <dt>{{ texts.integrity(record.integrity.algorithm) }}</dt>
          <dd class="storytype-document-authenticity__code">{{ record.integrity.hash }}</dd>
        </div>
        <div
          v-if="record.validationUrl"
          class="storytype-document-authenticity__field storytype-document-authenticity__field--wide"
        >
          <dt>{{ texts.validationCode }}</dt>
          <dd class="storytype-document-authenticity__code">{{ record.validationUrl }}</dd>
        </div>
      </dl>
    </div>
    <ol class="storytype-document-authenticity__steps">
      <li
        v-for="(step, index) in texts.steps"
        :key="index"
        class="storytype-document-authenticity__step"
      >
        <strong>{{ index + 1 }}. {{ step.title }}</strong>
        <span>{{ step.text }}</span>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import { dayOf, useCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader';
import type { DocumentAuthenticityProps } from './DocumentAuthenticity.types';

const props = withDefaults(defineProps<DocumentAuthenticityProps>(), {
  content: undefined,
  labels: undefined,
});

const texts = computed(() => useCaseReaderLabels(props.labels));
</script>

<style scoped>
.storytype-document-authenticity {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
}

.storytype-document-authenticity__kicker {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--storytype-uc-muted);
}

.storytype-document-authenticity__title {
  margin: -12px 0 0;
  font-size: 24px;
}

.storytype-document-authenticity__lead {
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-muted);
}

.storytype-document-authenticity__body {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-start;
}

.storytype-document-authenticity__code-box {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  width: 132px;
  margin: 0;
  font-size: 12px;
  line-height: 1.3;
  color: var(--storytype-uc-muted);
  text-align: center;
}

.storytype-document-authenticity__image {
  width: 132px;
  height: 132px;
}

.storytype-document-authenticity__steps {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-document-authenticity__step {
  display: flex;
  flex: 1 1 160px;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  font-size: 13px;
  line-height: 1.4;
  background: var(--storytype-uc-background);
  border-radius: 10px;
}

.storytype-document-authenticity__step strong {
  font-size: 14px;
}

.storytype-document-authenticity__step span {
  color: var(--storytype-uc-muted);
}

.storytype-document-authenticity__fields {
  flex: 1 1 280px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
  margin: 0;
}

.storytype-document-authenticity__field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.storytype-document-authenticity__field--wide {
  grid-column: 1 / -1;
}

.storytype-document-authenticity__field dt {
  font-size: 12px;
  color: var(--storytype-uc-muted);
}

.storytype-document-authenticity__field dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.storytype-document-authenticity__code {
  font-family: var(--storytype-uc-mono);
  word-break: break-all;
}

.storytype-document-authenticity__badge {
  align-self: flex-start;
  padding: 3px 12px;
  font-size: 13px;
  font-weight: 700;
  border: 1px solid;
  border-radius: 999px;
}

.storytype-document-authenticity__badge--valid {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-done-soft);
  border-color: var(--storytype-uc-done);
}

.storytype-document-authenticity__badge--superseded,
.storytype-document-authenticity__badge--draft {
  color: var(--storytype-uc-text);
  background: var(--storytype-uc-ongoing-soft);
  border-color: var(--storytype-uc-ongoing);
  border-style: dashed;
}

.storytype-document-authenticity__badge--revoked {
  color: var(--storytype-uc-surface);
  background: var(--storytype-uc-alert);
  border-color: var(--storytype-uc-alert);
}
</style>
