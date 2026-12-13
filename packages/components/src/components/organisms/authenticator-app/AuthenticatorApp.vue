<template>
  <section
    class="storytype-authenticator-app"
    :style="brandStyle(brand, { color: '#3b5bdb' })"
    :aria-label="text.title"
  >
    <header class="storytype-authenticator-app__bar">
      <span class="storytype-authenticator-app__mark" aria-hidden="true">
        <img v-if="isIconImage(brand?.icon)" :src="brand?.icon" alt="" />
        <template v-else>{{ brand?.icon ?? '🔐' }}</template>
      </span>
      <h2 class="storytype-authenticator-app__title">{{ text.title }}</h2>
    </header>

    <p v-if="!rows.length" class="storytype-authenticator-app__empty">{{ text.empty }}</p>

    <ul v-else class="storytype-authenticator-app__list">
      <li
        v-for="row in rows"
        :key="row.account.id"
        class="storytype-authenticator-app__item"
        :class="{ 'storytype-authenticator-app__item--warn': row.warn }"
      >
        <span class="storytype-authenticator-app__who">
          <b>{{ row.account.issuer }}</b>
          <small>{{ row.account.account }}</small>
        </span>
        <button
          type="button"
          class="storytype-authenticator-app__code"
          :aria-label="`${row.account.issuer}: ${row.reading.code.split('').join(' ')}`"
          @click="copy(row)"
        >
          {{ groupCode(row.reading.code) }}
        </button>
        <span
          class="storytype-authenticator-app__timer"
          role="timer"
          :aria-label="`${text.changesIn} ${row.reading.secondsLeft} s`"
          :style="{ '--left': String(1 - row.reading.progress) }"
        >
          <span aria-hidden="true">{{ row.reading.secondsLeft }}</span>
        </span>
        <span
          v-if="copiedId === row.account.id"
          class="storytype-authenticator-app__copied"
          role="status"
          >{{ text.copied }}</span
        >
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useSimulatedClock } from '../../../composables/use-simulated-clock';
import { brandStyle, groupCode, isIconImage } from '../../../utils/simulated-product';
import { readTotp, type TotpReading } from '../../../utils/totp';
import type {
  AuthenticatorAccount,
  AuthenticatorAppEmits,
  AuthenticatorAppLabels,
  AuthenticatorAppProps,
} from './AuthenticatorApp.types';

const props = withDefaults(defineProps<AuthenticatorAppProps>(), {
  tickMs: 250,
  warnAt: 5,
  muted: false,
  labels: () => ({}),
});
const emit = defineEmits<AuthenticatorAppEmits>();

const text = computed(
  (): AuthenticatorAppLabels => ({
    title: props.brand?.name ?? 'Authenticator',
    changesIn: 'Changes in',
    empty: 'No accounts yet',
    copied: 'Copied',
    ...props.labels,
  })
);

const { time } = useSimulatedClock({
  now: () => props.now,
  clock: () => props.clock,
  tickMs: props.tickMs,
});

interface Row {
  account: AuthenticatorAccount;
  reading: TotpReading;
  warn: boolean;
}

const rows = computed((): Row[] =>
  props.accounts.map(account => {
    const reading = readTotp(account.secret, time.value, account.options);
    return { account, reading, warn: reading.secondsLeft <= props.warnAt };
  })
);

const play = (movement: 'code-changed' | 'period-ending') => {
  if (!props.muted) props.sounds?.play(movement);
};

// The code of each account, and whether its period was already warned: a sound
// at the change, one when the end comes near, never twice for the same period.
const seen = new Map<string, { counter: number; warned: boolean }>();
watch(
  rows,
  current => {
    let changed = false;
    let ending = false;
    for (const row of current) {
      const before = seen.get(row.account.id);
      if (!before || before.counter !== row.reading.counter) {
        emit('code-change', row.account, row.reading.code);
        if (before) changed = true;
        seen.set(row.account.id, { counter: row.reading.counter, warned: row.warn });
      } else if (row.warn && !before.warned) {
        before.warned = true;
        ending = true;
      }
    }
    if (changed) play('code-changed');
    else if (ending) play('period-ending');
  },
  { immediate: true }
);

const copiedId = ref<string | null>(null);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
function copy(row: Row): void {
  emit('copy', row.account, row.reading.code);
  globalThis.navigator?.clipboard?.writeText(row.reading.code).catch(() => undefined);
  copiedId.value = row.account.id;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copiedId.value = null;
  }, 1500);
}
</script>

<style scoped lang="scss">
.storytype-authenticator-app {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: var(--storytype-authenticator-bg, inherit);
  color: inherit;
  font: inherit;

  &__bar {
    display: flex;
    align-items: center;
    gap: 0.6em;
    padding: 0.7em 1em;
    background: var(--storytype-sim-accent);
    color: var(--storytype-sim-on-accent);
  }

  &__mark {
    display: grid;
    place-items: center;
    width: 1.8em;
    height: 1.8em;
    border-radius: 24%;
    background: rgba(255, 255, 255, 0.18);
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__title {
    margin: 0;
    font-size: 1.1em;
    font-weight: 600;
  }

  &__empty {
    margin: 2em 1em;
    text-align: center;
    color: var(--storytype-phone-muted, #555b69);
  }

  &__list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item {
    position: relative;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-areas:
      'who timer'
      'code timer';
    align-items: center;
    gap: 0.1em 0.8em;
    padding: 0.8em 1em;
    border-bottom: 1px solid rgba(127, 127, 127, 0.18);
  }

  &__who {
    grid-area: who;
    display: grid;
    min-width: 0;

    b {
      font-weight: 600;
    }

    small {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--storytype-phone-muted, #555b69);
    }
  }

  &__code {
    grid-area: code;
    justify-self: start;
    padding: 0;
    border: 0;
    background: none;
    color: var(--storytype-sim-accent);
    font: 600 1.9em / 1.2 ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: color 0.3s;
  }

  &__item--warn &__code {
    color: var(--storytype-authenticator-warn, #d6336c);
  }

  &__timer {
    grid-area: timer;
    position: relative;
    display: grid;
    place-items: center;
    width: 2.4em;
    height: 2.4em;
    border-radius: 50%;
    background: conic-gradient(
      var(--storytype-sim-accent) calc(var(--left) * 360deg),
      rgba(127, 127, 127, 0.2) 0
    );
    font-size: 0.85em;
    font-weight: 600;

    &::before {
      content: '';
      position: absolute;
      inset: 0.3em;
      border-radius: 50%;
      background: var(--storytype-phone-screen, #fff);
    }

    span {
      position: relative;
    }
  }

  &__item--warn &__timer {
    background: conic-gradient(
      var(--storytype-authenticator-warn, #d6336c) calc(var(--left) * 360deg),
      rgba(127, 127, 127, 0.2) 0
    );
  }

  &__copied {
    position: absolute;
    right: 1em;
    bottom: 0.3em;
    font-size: 0.75em;
    color: var(--storytype-phone-muted, #555b69);
  }
}
</style>
