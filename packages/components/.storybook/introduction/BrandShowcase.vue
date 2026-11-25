<template>
  <div class="brand-showcase">
    <fieldset class="brand-showcase__switcher">
      <legend class="brand-showcase__legend">Pick a brand — none of them exists</legend>
      <!-- biome-ignore lint/a11y/noLabelWithoutControl: the radio is inside the label, and its id matches the label's for. -->
      <label
        v-for="option in BRANDS"
        :key="option.id"
        :for="`storytype-brand-${option.id}`"
        class="brand-showcase__option"
        :class="{ 'brand-showcase__option--on': option.id === brand.id }"
      >
        <input
          :id="`storytype-brand-${option.id}`"
          v-model="brandId"
          type="radio"
          name="storytype-brand"
          :value="option.id"
        />
        <img :src="brandLogo(option)" alt="" width="28" height="28" />
        <span>
          <strong>{{ option.name }}</strong>
          <small>{{ option.tagline }}</small>
        </span>
      </label>
    </fieldset>

    <div
      class="brand-showcase__stage"
      :style="{ ...brandProperties(brand), fontFamily: brand.font }"
    >
      <div class="brand-showcase__panel">
        <CounterPanel
          :title="brand.name.toUpperCase()"
          status="connected"
          :counters="counters"
          :logo-url="brandLogo(brand)"
        />
        <PlaybackControls
          state="paused"
          :index="step"
          :total="6"
          :labels="{ group: 'Tour of the shop' }"
          @command="move"
        />
      </div>
      <div class="brand-showcase__piece brand-showcase__statuses">
        <ConnectionStatus status="connected" status-text="Connected" />
        <ConnectionStatus status="forbidden" status-text="Read only" />
        <ConnectionStatus status="error" status-text="Offline" show-retry />
      </div>
      <div class="brand-showcase__piece">
        <p class="brand-showcase__caption">Delivery window</p>
        <RadioList v-model="slot" :opcoes="windows" color="primary" text-color="dark" />
      </div>
      <div class="brand-showcase__piece">
        <ErrorMessage
          title="Payment declined"
          message="The card was refused. Try another one, or pay on delivery."
          hide-copy
        />
      </div>
    </div>

    <div class="brand-showcase__code">
      <p>
        The whole brand is a handful of custom properties on any ancestor. No fork, no
        <code>!important</code>, no new build:
      </p>
      <pre><code>{{ css }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import ErrorMessage from '../../src/components/atoms/error-message/ErrorMessage.vue';
import ConnectionStatus from '../../src/components/molecules/connection-status/ConnectionStatus.vue';
import type { PlaybackCommand } from '../../src/components/molecules/playback-controls/PlaybackControls.types';
import PlaybackControls from '../../src/components/molecules/playback-controls/PlaybackControls.vue';
import type { RadioListOption } from '../../src/components/molecules/radio-list/RadioList.types';
import RadioList from '../../src/components/molecules/radio-list/RadioList.vue';
import type { CounterItem } from '../../src/components/organisms/counter-panel/CounterPanel.types';
import CounterPanel from '../../src/components/organisms/counter-panel/CounterPanel.vue';
import { BRANDS, brandLogo, brandProperties } from './brands';
import type { Brand } from './brands.types';

const brandId = ref(BRANDS[1]?.id ?? 'storytype');
const brand = computed(
  (): Brand => BRANDS.find(b => b.id === brandId.value) ?? (BRANDS[0] as Brand)
);

const counters: CounterItem[] = [
  { label: 'ORDERS', value: 128 },
  { label: 'PACKED', value: 96 },
  { label: 'LATE', value: 3, alert: true },
];

const windows: RadioListOption[] = [
  { codigo: 'AM', descricao: 'Morning, 8 to 12' },
  { codigo: 'PM', descricao: 'Afternoon, 1 to 6' },
  { codigo: 'EV', descricao: 'Evening, 6 to 9' },
];
const slot = ref<number | null>(1);

const step = ref(2);
const move = (command: PlaybackCommand) => {
  if (command === 'previous') step.value = Math.max(0, step.value - 1);
  if (command === 'next') step.value = Math.min(5, step.value + 1);
};

const css = computed(() => {
  const lines = Object.entries(brandProperties(brand.value)).map(
    ([name, value]) => `  ${name}: ${value};`
  );
  return `.your-app {\n${lines.join('\n')}\n}`;
});
</script>

<style scoped lang="scss">
.brand-showcase {
  display: grid;
  gap: 20px;

  &__switcher {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin: 0;
    padding: 0;
    border: 0;
  }

  &__legend {
    margin-bottom: 10px;
    padding: 0;
    font: 600 13px/1.3 system-ui, -apple-system, 'Segoe UI', sans-serif;
    color: #39415a;
  }

  &__option {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 14px 8px 8px;
    border: 1px solid #e3e6ef;
    border-radius: 999px;
    background: #ffffff;
    cursor: pointer;
    transition:
      border-color 140ms ease,
      box-shadow 140ms ease;

    input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }

    img {
      border-radius: 8px;
    }

    span {
      display: grid;
      gap: 2px;
    }

    strong {
      font: 650 13px/1.2 system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: #111827;
    }

    small {
      font: 400 11.5px/1.2 system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: #5b6478;
    }

    &:hover {
      border-color: #c7cdf0;
    }

    &:has(input:focus-visible) {
      outline: 3px solid #2c3f91;
      outline-offset: 2px;
    }

    &--on {
      border-color: #2c3f91;
      box-shadow: 0 0 0 1px #2c3f91;
    }
  }

  &__stage {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 16px;
    padding: 22px;
    border-radius: 18px;
    background: #f4f5f9;
  }

  &__panel {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px 28px;
    max-width: 100%;
    overflow-x: auto;
  }

  &__piece {
    padding: 12px 14px;
    border-radius: 12px;
    background: #ffffff;
    font-size: 13px;
  }

  &__caption {
    margin: 0 0 4px;
    font-weight: 650;
    font-size: 14px;
    color: #111827;
  }

  &__statuses {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 14px;
  }

  &__code {
    p {
      margin: 0 0 8px;
      font: 400 14px/1.5 system-ui, -apple-system, 'Segoe UI', sans-serif;
      color: #39415a;
    }

    pre {
      margin: 0;
      padding: 16px 18px;
      overflow-x: auto;
      border-radius: 12px;
      background: #0f172a;
      color: #e2e8f0;
      font: 400 12.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
    }
  }
}

@media (max-width: 860px) {
  .brand-showcase__stage {
    grid-template-columns: 1fr;
  }
}
</style>
