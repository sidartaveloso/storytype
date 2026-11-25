<template>
  <div class="spotlight">
    <fieldset class="spotlight__tabs">
      <legend class="spotlight__legend">Pick a publication — all of it invented</legend>
      <!-- biome-ignore lint/a11y/noLabelWithoutControl: the radio is inside the label, and its id matches the label's for. -->
      <label
        v-for="item in PUBLICATIONS"
        :key="item.id"
        :for="`storytype-publication-${item.id}`"
        class="spotlight__tab"
        :class="{ 'spotlight__tab--on': item.id === chosen.id }"
      >
        <input
          :id="`storytype-publication-${item.id}`"
          v-model="chosenId"
          type="radio"
          name="storytype-publication"
          :value="item.id"
        />
        <strong>{{ item.label }}</strong>
        <small>{{ item.by }}</small>
      </label>
    </fieldset>

    <div class="spotlight__stage">
      <div class="spotlight__book" :style="{ maxWidth: chosen.maxWidth }">
        <FlipBook :key="chosen.id" v-bind="chosen.props" :page="page" @flip="to => (page = to)" />
      </div>
      <div class="spotlight__controls">
        <Button
          :icon="ChevronLeft"
          aria-label="Previous page"
          :disabled="first === 0"
          @click="previous"
        />
        <p class="spotlight__caption" aria-live="polite">{{ caption }}</p>
        <Button
          :icon="ChevronRight"
          aria-label="Next page"
          :disabled="last >= total - 1"
          @click="next"
        />
      </div>
      <p class="spotlight__note">{{ chosen.note }} Drag or swipe the page, or use the arrows.</p>
    </div>

    <div class="spotlight__models">
      <article v-for="model in MODELS" :key="model.title" class="spotlight__model">
        <div class="spotlight__model-book" inert aria-hidden="true">
          <div :style="{ width: model.width }">
            <FlipBook v-bind="model.props" :duration-ms="0" />
          </div>
        </div>
        <h3>{{ model.title }}</h3>
        <p>{{ model.text }}</p>
        <code>{{ model.code }}</code>
      </article>
    </div>

    <div class="spotlight__more">
      <ul class="spotlight__features">
        <li v-for="feature in FEATURES" :key="feature">{{ feature }}</li>
      </ul>
      <pre><code>{{ SNIPPET }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import Button from '../../src/components/atoms/button/Button.vue';
import {
  flipBookCalendarMock,
  flipBookCatalogueMock,
  flipBookMagazineMock,
  flipBookMenuMock,
  flipBookNotepadMock,
  flipBookPictureBookMock,
} from '../../src/components/molecules/flip-book/FlipBook.mock';
import type { FlipBookProps } from '../../src/components/molecules/flip-book/FlipBook.types';
import FlipBook from '../../src/components/molecules/flip-book/FlipBook.vue';
import { visiblePages } from '../../src/utils/page-flip';

interface Publication {
  readonly id: string;
  readonly label: string;
  /** The invented publisher. */
  readonly by: string;
  readonly props: FlipBookProps;
  readonly maxWidth: string;
  readonly note: string;
}

const PUBLICATIONS: readonly Publication[] = [
  {
    id: 'magazine',
    label: 'Magazine',
    by: 'Saltline, issue 12',
    props: { ...flipBookMagazineMock },
    maxWidth: '820px',
    note: 'Two pages across the spine, the cover alone and centred.',
  },
  {
    id: 'book',
    label: 'Picture book',
    by: 'The Lighthouse Cat',
    props: { ...flipBookPictureBookMock, openPages: 2 },
    maxWidth: '640px',
    note: 'A bedtime story, two pages at a time.',
  },
  {
    id: 'catalogue',
    label: 'Catalogue',
    by: 'Lumora, autumn',
    props: { ...flipBookCatalogueMock },
    maxWidth: '820px',
    note: 'Products two to a page, prices where the eye lands.',
  },
  {
    id: 'menu',
    label: 'Menu',
    by: 'Bramble & Co.',
    props: { ...flipBookMenuMock },
    maxWidth: '360px',
    note: 'One page at a time, as on a phone at the table.',
  },
  {
    id: 'calendar',
    label: 'Wall calendar',
    by: 'Vantor Rail 2027',
    props: { ...flipBookCalendarMock },
    maxWidth: '460px',
    note: 'The spine at the top: the month turns upwards.',
  },
  {
    id: 'notepad',
    label: 'Notepad',
    by: 'Kestrel Labs, field notes',
    props: { ...flipBookNotepadMock },
    maxWidth: '320px',
    note: 'A reporter’s pad, one sheet at a time, flipped up.',
  },
];

const chosenId = ref(PUBLICATIONS[0]?.id ?? 'magazine');
const chosen = computed(
  (): Publication =>
    PUBLICATIONS.find(p => p.id === chosenId.value) ?? (PUBLICATIONS[0] as Publication)
);
const page = ref(0);
watch(chosenId, () => {
  page.value = 0;
});

const total = computed(() => chosen.value.props.pages.length);
const visible = computed(() =>
  visiblePages(page.value, total.value, {
    open: chosen.value.props.openPages === 2 ? 2 : 1,
    cover: chosen.value.props.cover ?? true,
  })
);
const first = computed(() => visible.value[0] ?? 0);
const last = computed(() => visible.value.at(-1) ?? 0);
const caption = computed(() =>
  visible.value.length === 2
    ? `Pages ${first.value + 1}–${last.value + 1} of ${total.value}`
    : `Page ${first.value + 1} of ${total.value}`
);
const previous = () => {
  if (first.value > 0) page.value = first.value - 1;
};
const next = () => {
  if (last.value < total.value - 1) page.value = last.value + 1;
};

const MODELS = [
  {
    title: 'Side spine, one page',
    text: 'For phones and narrow columns: a menu, a slide deck, a story.',
    code: `openPages: 1`,
    props: { ...flipBookMenuMock, page: 1 },
    width: '104px',
  },
  {
    title: 'Side spine, two pages',
    text: 'For books, magazines and catalogues, with the cover alone.',
    code: `openPages: 2, cover: true`,
    props: { ...flipBookMagazineMock, page: 2 },
    width: '225px',
  },
  {
    title: 'Spine at the top',
    text: 'For calendars and notepads: horizontal paging becomes vertical.',
    code: `binding: 'top'`,
    props: { ...flipBookCalendarMock, page: 1 },
    width: '112px',
  },
] as const;

const FEATURES = [
  'Paging on the side or at the top (binding), one page or two, or auto by width',
  'The leaf curls in 3D, in strips, with ambient light and gloss you can tune',
  'Drag, swipe or drive it from your own buttons: it emits flip',
  'Far pages arrive leaf by leaf, within maxPassageMs',
  'Reduced motion? durationMs: 0 and the book simply jumps',
  'Pages are image URLs: SVG, PNG, renders of your PDF',
];

const SNIPPET = `<FlipBook
  :pages="pages"
  :page="page"
  binding="top"
  :open-pages="2"
  @flip="page = $event"
/>`;
</script>

<style scoped lang="scss">
$ink: #111827;
$muted: #4b5468;
$brand: #2c3f91;
$line: #e3e6ef;
$font: system-ui, -apple-system, 'Segoe UI', sans-serif;

.spotlight {
  display: grid;
  gap: 22px;
  font-family: $font;

  &__tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
  }

  &__legend {
    margin-bottom: 10px;
    padding: 0;
    font: 600 13px/1.3 $font;
    color: #39415a;
  }

  &__tab {
    display: grid;
    gap: 2px;
    padding: 9px 14px;
    border: 1px solid $line;
    border-radius: 12px;
    background: #ffffff;
    cursor: pointer;

    input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
    }

    strong {
      font: 650 13px/1.2 $font;
      color: $ink;
    }

    small {
      font: 400 11.5px/1.2 $font;
      color: $muted;
    }

    &:hover {
      border-color: #c7cdf0;
    }

    &:has(input:focus-visible) {
      outline: 3px solid $brand;
      outline-offset: 2px;
    }

    &--on {
      border-color: $brand;
      box-shadow: 0 0 0 1px $brand;
    }
  }

  &__stage {
    display: grid;
    justify-items: center;
    gap: 14px;
    padding: 36px 24px 22px;
    border-radius: 24px;
    background:
      radial-gradient(circle at 50% 0%, rgba(129, 140, 248, 0.18), transparent 60%),
      linear-gradient(180deg, #f4f5fb 0%, #eceef6 100%);
  }

  &__book {
    width: 100%;
    filter: drop-shadow(0 24px 30px rgba(15, 23, 42, 0.22));
  }

  &__controls {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  &__caption {
    min-width: 140px;
    margin: 0;
    font: 600 13px/1 $font;
    color: #39415a;
    text-align: center;
  }

  &__note {
    margin: 0;
    font: 400 13px/1.5 $font;
    color: $muted;
    text-align: center;
  }

  &__models {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }

  &__model {
    display: grid;
    align-content: start;
    gap: 8px;
    padding: 18px;
    border: 1px solid $line;
    border-radius: 16px;
    background: #ffffff;

    h3 {
      margin: 6px 0 0;
      font: 700 15px/1.3 $font;
      color: $ink;
    }

    p {
      margin: 0;
      font: 400 13px/1.5 $font;
      color: $muted;
    }

    code {
      justify-self: start;
      padding: 3px 8px;
      border-radius: 6px;
      font: 500 12px/1.4 ui-monospace, SFMono-Regular, Menlo, monospace;
      color: #312e81;
      background: #eef0fb;
    }
  }

  &__model-book {
    display: grid;
    place-items: center;
    height: 170px;
    padding: 10px;
    border-radius: 12px;
    background: #f4f5fb;
    overflow: hidden;
  }

  &__more {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 18px;
    align-items: start;

    pre {
      margin: 0;
      padding: 16px 18px;
      border-radius: 12px;
      color: #e2e8f0;
      background: #0f172a;
      font: 400 12.5px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: pre-wrap;
    }
  }

  &__features {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      position: relative;
      padding-left: 26px;
      font: 400 14px/1.5 $font;
      color: #39415a;

      &::before {
        content: '';
        position: absolute;
        top: 6px;
        left: 4px;
        width: 10px;
        height: 10px;
        border-radius: 3px;
        background: $brand;
        transform: rotate(45deg);
      }
    }
  }
}

@media (max-width: 860px) {
  .spotlight__models,
  .spotlight__more {
    grid-template-columns: 1fr;
  }
}
</style>
