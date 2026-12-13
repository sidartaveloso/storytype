<template>
  <section
    class="storytype-received-sms"
    :style="brandStyle(brand, { color: '#2e9e5b' })"
    :aria-label="`${text.title}: ${from}`"
  >
    <header class="storytype-received-sms__bar">
      <span class="storytype-received-sms__avatar" aria-hidden="true">{{ initial }}</span>
      <span class="storytype-received-sms__from">
        <b>{{ from }}</b>
        <small>{{ text.title }}</small>
      </span>
    </header>
    <ol class="storytype-received-sms__thread" aria-live="polite">
      <li
        v-for="(message, index) in messages"
        :key="message.id"
        class="storytype-received-sms__message"
        :class="{ 'storytype-received-sms__message--new': index === messages.length - 1 && arrived }"
      >
        <small class="storytype-received-sms__when">
          {{ text.kind }}
          · {{ phoneTime(message.at, locale, timeZone) }}
        </small>
        <p class="storytype-received-sms__bubble">
          <template v-for="(part, p) in parts(message.text)" :key="p">
            <button
              v-if="part.code"
              type="button"
              class="storytype-received-sms__code"
              @click="pick(part.text, message)"
            >
              {{ part.text }}
            </button>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
      </li>
    </ol>
    <p v-if="copied" class="storytype-received-sms__copied" role="status">{{ text.copied }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { brandStyle, phoneTime, splitCodes } from '../../../utils/simulated-product';
import type {
  ReceivedSmsEmits,
  ReceivedSmsLabels,
  ReceivedSmsProps,
  SmsMessage,
} from './ReceivedSms.types';

const props = withDefaults(defineProps<ReceivedSmsProps>(), {
  locale: 'en-US',
  highlightCodes: true,
  muted: false,
  labels: () => ({}),
});
const emit = defineEmits<ReceivedSmsEmits>();

const text = computed(
  (): ReceivedSmsLabels => ({
    title: props.brand?.name ?? 'Messages',
    kind: 'Text message',
    copied: 'Copied',
    ...props.labels,
  })
);
const initial = computed(() => props.from.trim().charAt(0).toUpperCase() || '#');
const parts = (body: string) =>
  props.highlightCodes ? splitCodes(body) : [{ text: body, code: false }];

// A message added at the end has just arrived: it pops in, and the phone sounds.
const arrived = ref(false);
watch(
  () => props.messages.at(-1)?.id,
  (last, before) => {
    arrived.value = !!last && before !== undefined && last !== before;
    if (arrived.value && !props.muted) props.sounds?.play('message-arrived');
  }
);

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
function pick(code: string, message: SmsMessage): void {
  emit('code-click', code, message);
  globalThis.navigator?.clipboard?.writeText(code).catch(() => undefined);
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied.value = false;
  }, 1500);
}
</script>

<style scoped lang="scss">
.storytype-received-sms {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100%;
  font: inherit;

  &__bar {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25em;
    padding: 0.4em 1em 0.7em;
    border-bottom: 1px solid rgba(127, 127, 127, 0.2);
    text-align: center;
  }

  &__avatar {
    display: grid;
    place-items: center;
    width: 2.4em;
    height: 2.4em;
    border-radius: 50%;
    background: linear-gradient(#a3a9b6, #7d8494);
    color: #fff;
    font-weight: 600;
  }

  &__from {
    display: grid;

    small {
      font-size: 0.75em;
      color: var(--storytype-phone-muted, #555b69);
    }
  }

  &__thread {
    margin: 0;
    padding: 0.8em 0.9em;
    list-style: none;
    display: grid;
    gap: 0.6em;
  }

  &__message {
    display: grid;
    justify-items: start;
    gap: 0.2em;

    &--new {
      animation: storytype-sms-pop 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.3);
    }
  }

  &__when {
    justify-self: center;
    font-size: 0.72em;
    color: var(--storytype-phone-muted, #555b69);
  }

  &__bubble {
    max-width: 82%;
    margin: 0;
    padding: 0.5em 0.8em;
    border-radius: 1.1em 1.1em 1.1em 0.3em;
    background: var(--storytype-sms-bubble, rgba(127, 127, 127, 0.16));
    overflow-wrap: anywhere;
  }

  &__code {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    text-decoration-color: var(--storytype-sim-accent);
    text-underline-offset: 0.15em;
    cursor: pointer;
  }

  &__copied {
    position: absolute;
    left: 50%;
    bottom: 1.6em;
    margin: 0;
    padding: 0.3em 0.8em;
    transform: translateX(-50%);
    border-radius: 999px;
    background: rgba(20, 24, 34, 0.85);
    color: #fff;
    font-size: 0.8em;
  }
}

@keyframes storytype-sms-pop {
  from {
    transform: translateY(0.8em) scale(0.92);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .storytype-received-sms__message--new {
    animation: none;
  }
}
</style>
