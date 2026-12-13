<template>
  <article
    class="storytype-received-email"
    :style="brandStyle(brand, { color: '#1864ab' })"
    :aria-label="`${text.title}: ${email.subject}`"
  >
    <header class="storytype-received-email__bar">{{ text.title }}</header>
    <h2 class="storytype-received-email__subject">{{ email.subject }}</h2>
    <div class="storytype-received-email__head">
      <span class="storytype-received-email__avatar" aria-hidden="true">{{ initial }}</span>
      <span class="storytype-received-email__who">
        <b>{{ email.from.name ?? email.from.address }}</b>
        <small>{{ text.to }} {{ email.to.name ?? email.to.address }}</small>
      </span>
      <time class="storytype-received-email__when" :datetime="new Date(email.at).toISOString()">
        {{ phoneTime(email.at, locale, timeZone) }}
      </time>
    </div>
    <div class="storytype-received-email__body">
      <p v-for="(paragraph, i) in paragraphs" :key="i">
        <template v-for="(part, p) in paragraph" :key="p">
          <strong v-if="part.code" class="storytype-received-email__code">{{ part.text }}</strong>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
      <div v-if="email.actions?.length" class="storytype-received-email__actions">
        <a
          v-for="action in email.actions"
          :key="action.href"
          class="storytype-received-email__action"
          :href="action.href"
          @click.prevent="emit('action', action)"
          >{{ action.label }}</a
        >
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { brandStyle, phoneTime, splitCodes } from '../../../utils/simulated-product';
import type {
  ReceivedEmailEmits,
  ReceivedEmailLabels,
  ReceivedEmailProps,
} from './ReceivedEmail.types';

const props = withDefaults(defineProps<ReceivedEmailProps>(), {
  locale: 'en-US',
  highlightCodes: true,
  muted: false,
  labels: () => ({}),
});
const emit = defineEmits<ReceivedEmailEmits>();

const text = computed(
  (): ReceivedEmailLabels => ({ title: props.brand?.name ?? 'Mail', to: 'to', ...props.labels })
);
const initial = computed(() =>
  (props.email.from.name ?? props.email.from.address).charAt(0).toUpperCase()
);
const paragraphs = computed(() =>
  props.email.body
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => (props.highlightCodes ? splitCodes(p) : [{ text: p, code: false }]))
);

watch(
  () => props.email.id,
  (now, before) => {
    if (now !== before && !props.muted) props.sounds?.play('message-arrived');
  }
);
</script>

<style scoped lang="scss">
.storytype-received-email {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  font: inherit;

  &__bar {
    padding: 0.5em 1em;
    color: var(--storytype-sim-accent);
    font-weight: 600;
  }

  &__subject {
    margin: 0;
    padding: 0.2em 1em 0.5em;
    font-size: 1.25em;
    line-height: 1.25;
  }

  &__head {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.6em;
    padding: 0.4em 1em 0.8em;
    border-bottom: 1px solid rgba(127, 127, 127, 0.2);
  }

  &__avatar {
    display: grid;
    place-items: center;
    width: 2.1em;
    height: 2.1em;
    border-radius: 50%;
    background: var(--storytype-sim-accent);
    color: var(--storytype-sim-on-accent);
    font-weight: 600;
  }

  &__who {
    display: grid;
    min-width: 0;

    small {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--storytype-phone-muted, #555b69);
    }
  }

  &__when {
    font-size: 0.8em;
    color: var(--storytype-phone-muted, #555b69);
  }

  &__body {
    padding: 0.4em 1em 1.5em;

    p {
      margin: 0.7em 0;
    }
  }

  &__code {
    font-size: 1.3em;
    letter-spacing: 0.08em;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5em;
    margin-top: 1em;
  }

  &__action {
    display: inline-block;
    padding: 0.55em 1em;
    border-radius: 0.5em;
    background: var(--storytype-sim-accent);
    color: var(--storytype-sim-on-accent);
    font-weight: 600;
    text-decoration: none;
  }
}
</style>
