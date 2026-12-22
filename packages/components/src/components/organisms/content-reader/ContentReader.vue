<template>
  <div
    ref="root"
    class="storytype-content-reader"
    :class="[
      `storytype-content-reader--${format}`,
      `storytype-content-reader--${scrollMode}`,
      {
        'storytype-content-reader--without-navigation': !navigationVisible,
        'storytype-content-reader--without-guide': !guideVisible,
        'storytype-content-reader--simple-reading': simpleReading,
        'storytype-content-reader--compact': compact,
        'storytype-content-reader--narrow': narrow,
      },
    ]"
    :style="{ '--storytype-content-reader-top': `${topHeight}px` }"
  >
    <div ref="top" class="storytype-content-reader__top">
      <slot name="header" />
      <div class="storytype-content-reader__toolbar">
        <Button
          v-if="compact && navigationVisible"
          class="storytype-content-reader__contents-button"
          size="sm"
          variant="ghost"
          :icon="ListTree"
          :aria-expanded="drawerOpen ? 'true' : 'false'"
          :aria-label="text.contents"
          @click="drawerOpen = !drawerOpen"
        />
        <slot name="toolbar-start" />
        <ToggleSwitch
          v-if="navigationSwitch && !compact"
          size="sm"
          :model-value="navigationVisible"
          :label="text.navigationSwitch"
          @update:model-value="setNavigationVisible"
        />
        <ToggleSwitch
          v-if="simpleReadingAvailable"
          size="sm"
          :model-value="simpleReading"
          :label="text.simpleReading"
          @update:model-value="setSimpleReading"
        />
        <ToggleSwitch
          v-if="guideSwitch"
          size="sm"
          :model-value="guideVisible"
          :label="text.guideSwitch"
          @update:model-value="setGuideVisible"
        />
        <div class="storytype-content-reader__actions"><slot name="toolbar-end" /></div>
      </div>
    </div>

    <div class="storytype-content-reader__body">
      <div
        v-if="navigationVisible"
        class="storytype-content-reader__navigation"
        :class="{ 'storytype-content-reader__navigation--open': drawerOpen }"
      >
        <Button
          v-if="compact"
          class="storytype-content-reader__close-drawer"
          size="sm"
          variant="ghost"
          :icon="X"
          :aria-label="text.closeContents"
          @click="drawerOpen = false"
        />
        <ReaderNavigation
          :items="items"
          :current="current"
          :heading="navigationHeading"
          :labels="{ navigation: text.contents }"
          @select="fromNavigation"
        >
          <template v-if="$slots['navigation-before']" #before
            ><slot name="navigation-before" /></template
          >
          <template v-if="$slots['navigation-item']" #item="slotProps">
            <slot name="navigation-item" v-bind="slotProps" />
          </template>
          <template v-if="$slots['navigation-after']" #after
            ><slot name="navigation-after" /></template
          >
        </ReaderNavigation>
      </div>

      <main
        ref="content"
        class="storytype-content-reader__content"
        :tabindex="scrollMode === 'areas' ? 0 : undefined"
      >
        <slot name="content-before" />

        <template v-if="format === 'scroll'">
          <template v-for="(item, index) in items" :key="item.id">
            <section
              class="storytype-content-reader__item"
              :class="{ 'storytype-content-reader__item--focused': item.id === current }"
              :data-reader-item="item.id"
            >
              <slot name="item" :item="item" :index="index" :focused="item.id === current">
                <h2 class="storytype-content-reader__item-title">{{ item.title }}</h2>
              </slot>
            </section>
            <div
              v-if="guidePlace === 'inline' && item.id === current"
              class="storytype-content-reader__inline-guide"
            >
              <ReaderGuide
                v-bind="guideProps"
                @previous="step(-1)"
                @next="step(1)"
                @back="emit('guideBack')"
              >
                <template #title="{ item: guided }"
                  ><slot name="guide-title" :item="guided">{{ guided?.title }}</slot></template
                >
                <slot name="guide" :item="currentItem" :index="currentIndex" />
                <template v-if="$slots['guide-footer']" #footer
                  ><slot name="guide-footer" /></template
                >
              </ReaderGuide>
            </div>
          </template>
        </template>

        <div v-else-if="format === 'sheets'" ref="desk" class="storytype-content-reader__desk">
          <div
            class="storytype-content-reader__sheets"
            :style="{ transform: sheetScale < 1 ? `scale(${sheetScale})` : undefined }"
          >
            <article
              v-if="$slots.cover"
              class="storytype-content-reader__sheet storytype-content-reader__sheet--cover"
            >
              <slot name="cover" />
            </article>
            <article
              v-for="index in sheetCount"
              :key="index"
              class="storytype-content-reader__sheet"
              :data-reader-sheet="index"
            >
              <div class="storytype-content-reader__sheet-content">
                <slot name="sheet" :index="index - 1" />
              </div>
              <footer class="storytype-content-reader__sheet-footer">
                {{ text.sheetPosition(index, sheetCount) }}
              </footer>
            </article>
          </div>
        </div>

        <AudioTranscriptPlayer
          v-else-if="format === 'audio' && audio"
          ref="player"
          class="storytype-content-reader__audio"
          :src="audio.src"
          :lines="audio.lines"
          :initial-time="initialTime"
          :labels="audioLabels"
          @time="fromTime"
          @seek="fromTime"
        >
          <template v-if="$slots['transcript-line']" #line="slotProps">
            <slot name="transcript-line" v-bind="slotProps" />
          </template>
        </AudioTranscriptPlayer>

        <div v-else-if="format === 'stage'" class="storytype-content-reader__stage">
          <slot name="stage" :focused="current" />
        </div>

        <slot name="content-after" />
      </main>

      <div
        v-if="guideVisible && guidePlace !== 'inline'"
        class="storytype-content-reader__guide"
        :class="{
          'storytype-content-reader__guide--sheet': guidePlace === 'sheet',
          'storytype-content-reader__guide--open': guidePlace === 'sheet' && sheetOpen,
        }"
      >
        <ReaderGuide
          v-bind="guideProps"
          :closable="guidePlace === 'sheet'"
          @previous="step(-1)"
          @next="step(1)"
          @back="emit('guideBack')"
          @close="sheetOpen = false"
        >
          <template #title="{ item: guided }"
            ><slot name="guide-title" :item="guided">{{ guided?.title }}</slot></template
          >
          <slot name="guide" :item="currentItem" :index="currentIndex" />
          <template v-if="$slots['guide-footer']" #footer><slot name="guide-footer" /></template>
        </ReaderGuide>
      </div>
    </div>

    <Button
      v-if="guideVisible && guidePlace === 'sheet' && !sheetOpen"
      class="storytype-content-reader__open-guide"
      variant="primary"
      :icon="MessageCircleQuestion"
      @click="sheetOpen = true"
    >
      {{ text.openGuide }}
    </Button>
    <div
      v-if="drawerOpen && compact"
      class="storytype-content-reader__scrim"
      aria-hidden="true"
      @click="drawerOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ListTree, MessageCircleQuestion, X } from '@lucide/vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { provideSimpleReading } from '../../../composables/use-simple-reading/use-simple-reading';
import {
  formatReaderAddress,
  itemAtTime,
  itemInFocusWhileReading,
  neighbourOf,
  parseReaderAddress,
} from '../../../utils/reading-focus/reading-focus';
import type { ItemBox } from '../../../utils/reading-focus/reading-focus.types';
import Button from '../../atoms/button/Button.vue';
import ToggleSwitch from '../../atoms/toggle-switch/ToggleSwitch.vue';
import type { AudioTranscriptPlayerExposed } from '../../molecules/audio-transcript-player/AudioTranscriptPlayer.types';
import AudioTranscriptPlayer from '../../molecules/audio-transcript-player/AudioTranscriptPlayer.vue';
import type { ReaderGuideProps } from '../../molecules/reader-guide/ReaderGuide.types';
import ReaderGuide from '../../molecules/reader-guide/ReaderGuide.vue';
import ReaderNavigation from '../../molecules/reader-navigation/ReaderNavigation.vue';
import {
  CONTENT_READER_SHEET_WIDTH,
  type ContentReaderEmits,
  type ContentReaderExposed,
  type ContentReaderFocusCause,
  type ContentReaderLabels,
  type ContentReaderProps,
  DEFAULT_CONTENT_READER_LABELS,
} from './ContentReader.types';

const props = withDefaults(defineProps<ContentReaderProps>(), {
  format: 'scroll',
  focused: undefined,
  navigationVisible: true,
  guideVisible: true,
  simpleReading: false,
  simpleReadingAvailable: false,
  guideSwitch: true,
  navigationSwitch: false,
  scrollMode: 'page',
  conductor: 'reading',
  mobileGuide: 'inline',
  sheets: 0,
  audio: undefined,
  navigationHeading: undefined,
  guideEyebrow: undefined,
  guideDetailOpen: false,
  syncAddress: false,
  readingLine: 0.35,
  labels: () => ({}),
  audioLabels: () => ({}),
});
const emit = defineEmits<ContentReaderEmits>();

const text = computed(
  (): ContentReaderLabels => ({ ...DEFAULT_CONTENT_READER_LABELS, ...props.labels })
);

const root = ref<HTMLElement>();
const top = ref<HTMLElement>();
const content = ref<HTMLElement>();
const desk = ref<HTMLElement>();
const player = ref<AudioTranscriptPlayerExposed>();

// --- The states shared through v-model, kept locally so the reader works uncontrolled too.

const ownFocus = ref<string | undefined>(props.focused);
watch(
  () => props.focused,
  id => {
    if (id !== undefined && id !== ownFocus.value)
      goTo(id, 'playback', props.conductor === 'playback' ? 'nearest' : 'start');
  }
);
const current = computed(() => ownFocus.value ?? props.items[0]?.id);
const currentIndex = computed(() =>
  Math.max(
    0,
    props.items.findIndex(item => item.id === current.value)
  )
);
const currentItem = computed(() => props.items[currentIndex.value]);

const simpleReading = ref(props.simpleReading);
watch(
  () => props.simpleReading,
  on => (simpleReading.value = on)
);
provideSimpleReading(simpleReading);

const guideVisible = ref(props.guideVisible);
watch(
  () => props.guideVisible,
  on => (guideVisible.value = on)
);

const navigationVisible = ref(props.navigationVisible);
watch(
  () => props.navigationVisible,
  on => (navigationVisible.value = on)
);

function setSimpleReading(on: boolean): void {
  simpleReading.value = on;
  emit('update:simpleReading', on);
}

function setNavigationVisible(on: boolean): void {
  navigationVisible.value = on;
  emit('update:navigationVisible', on);
}

function setGuideVisible(on: boolean): void {
  guideVisible.value = on;
  emit('update:guideVisible', on);
}

// --- Screen width: the drawer under 1181 px, one column under 761 px.

const compact = ref(false);
const narrow = ref(false);
const drawerOpen = ref(false);
const sheetOpen = ref(false);
let compactQuery: MediaQueryList | undefined;
let narrowQuery: MediaQueryList | undefined;

function readWidth(): void {
  compact.value = compactQuery?.matches ?? false;
  narrow.value = narrowQuery?.matches ?? false;
  if (!compact.value) drawerOpen.value = false;
}

const guidePlace = computed((): 'aside' | 'inline' | 'sheet' => {
  if (!narrow.value) return 'aside';
  return props.mobileGuide === 'inline' && props.format === 'scroll' ? 'inline' : 'sheet';
});

const guideProps = computed(
  (): ReaderGuideProps => ({
    item: currentItem.value,
    index: currentIndex.value,
    total: props.items.length,
    eyebrow: props.guideEyebrow,
    detailOpen: props.guideDetailOpen,
    formatPosition: text.value.guidePosition,
    labels: {
      guide: text.value.guide,
      previous: text.value.previous,
      next: text.value.next,
      close: text.value.close,
      back: text.value.back,
    },
  })
);

// --- Focus: who moves it and where the reading goes.

const conductedByPlayback = computed(
  () => props.conductor === 'playback' || props.format === 'audio'
);

/** What moved the focus last: at the end of the page, a chosen item keeps it. */
let lastCause: ContentReaderFocusCause = 'reading';

function setFocus(id: string, cause: ContentReaderFocusCause): void {
  lastCause = cause;
  if (id === ownFocus.value) return;
  ownFocus.value = id;
  emit('update:focused', id);
  emit('focus', id, cause);
}

/** Takes the reader to an item: focus, scroll and, in the audio, the point where it starts. */
function goTo(
  id: string,
  cause: ContentReaderFocusCause,
  block: 'start' | 'nearest' = 'start'
): void {
  if (!props.items.some(item => item.id === id)) return;
  setFocus(id, cause);
  if (props.format === 'audio') {
    const start = props.items.find(item => item.id === id)?.start;
    if (start !== undefined && cause !== 'playback') player.value?.seek(start);
    return;
  }
  nextTick(() => scrollToItem(id, block));
}

function step(direction: -1 | 1): void {
  const next = neighbourOf(
    props.items.map(item => item.id),
    current.value,
    direction
  );
  if (next) goTo(next, 'guide');
}

function fromNavigation(id: string): void {
  drawerOpen.value = false;
  goTo(id, 'navigation');
}

/** A click on the text focuses its item, unless it was on a link, a control or a selection. */
function fromContent(event: MouseEvent): void {
  if (props.format === 'audio') return;
  const target = event.target as Element | null;
  if (!target || target.closest('a, button, input, select, textarea, summary, [role="button"]'))
    return;
  if (globalThis.getSelection?.()?.toString()) return;
  const id = target.closest<HTMLElement>('[data-reader-item]')?.dataset.readerItem;
  if (!id) return;
  setFocus(id, 'content');
  if (guidePlace.value === 'sheet') sheetOpen.value = true;
}

// --- Scrolling: to an item, and following the reading.

let followingPaused = false;
let resumeTimer: ReturnType<typeof setTimeout> | undefined;

function reducedMotion(): boolean {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function areasScroll(): boolean {
  if (props.scrollMode !== 'areas' || compact.value || !content.value) return false;
  return getComputedStyle(content.value).overflowY === 'auto';
}

function anchorOf(id: string): HTMLElement | null {
  return (
    content.value?.querySelector<HTMLElement>(`[data-reader-item="${CSS.escape(id)}"]`) ?? null
  );
}

/** Scrolls to an item and lets the reading-following rest until the scroll ends. */
function scrollToItem(id: string, block: 'start' | 'nearest'): void {
  const anchor = anchorOf(id);
  if (!anchor) return;
  pauseFollowing();
  anchor.scrollIntoView?.({ behavior: reducedMotion() ? 'auto' : 'smooth', block });
}

function pauseFollowing(): void {
  followingPaused = true;
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => (followingPaused = false), 1500);
}

function onScrollEnd(): void {
  if (!followingPaused) return;
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(() => (followingPaused = false), 250);
}

let frame = 0;
function onScroll(): void {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    followTheReading();
  });
}

function followTheReading(): void {
  if (followingPaused || conductedByPlayback.value || !content.value) return;
  if (guidePlace.value === 'inline') return;
  const anchors = Array.from(content.value.querySelectorAll<HTMLElement>('[data-reader-item]'));
  const boxes: ItemBox[] = anchors.map(anchor => {
    const box = anchor.getBoundingClientRect();
    return { id: anchor.dataset.readerItem ?? '', top: box.top, bottom: box.bottom };
  });
  const area = areasScroll() && content.value ? content.value : undefined;
  const page = document.scrollingElement ?? document.documentElement;
  const band = area?.getBoundingClientRect();
  const id = itemInFocusWhileReading({
    boxes,
    visibleTop: band ? band.top : topHeight.value,
    visibleBottom: band ? band.bottom : window.innerHeight,
    scrollTop: (area ?? page).scrollTop,
    clientHeight: area ? area.clientHeight : window.innerHeight,
    scrollHeight: (area ?? page).scrollHeight,
    ratio: props.readingLine,
    ...(lastCause === 'reading' ? {} : { keep: current.value }),
  });
  if (id) setFocus(id, 'reading');
}

// --- The audio: the focus follows the point being played.

const time = ref(0);
const initialTime = ref(0);

function fromTime(seconds: number): void {
  time.value = seconds;
  const timed = props.items.flatMap(item =>
    item.start === undefined ? [] : [{ id: item.id, start: item.start }]
  );
  const id = itemAtTime(timed, seconds);
  if (id) setFocus(id, 'playback');
}

// --- Sheets: scaled down to fit the desk.

const sheetCount = computed(() => Math.max(0, Math.floor(props.sheets)));
const sheetScale = ref(1);
let deskObserver: ResizeObserver | undefined;

watch(desk, (element, previous) => {
  if (previous) deskObserver?.unobserve(previous);
  if (element) deskObserver?.observe(element);
});

function fitSheets(): void {
  const area = desk.value;
  if (!area) return;
  const scale = Math.min(1, area.clientWidth / CONTENT_READER_SHEET_WIDTH);
  sheetScale.value = scale > 0 ? scale : 1;
  const inner = area.firstElementChild as HTMLElement | null;
  if (inner && sheetScale.value < 1) {
    nextTick(() => {
      area.style.height = `${inner.scrollHeight * sheetScale.value}px`;
    });
  } else {
    area.style.height = '';
  }
}

// --- The top: its height is where the reading line and the sticky parts start.

const topHeight = ref(0);
let topObserver: ResizeObserver | undefined;

// --- The address.

let addressTimer: ReturnType<typeof setTimeout> | undefined;
const address = computed(() =>
  formatReaderAddress({
    item: current.value,
    guide: guideVisible.value,
    simple: simpleReading.value,
    time: props.format === 'audio' ? time.value : undefined,
  })
);

watch(address, value => {
  if (!props.syncAddress) return;
  clearTimeout(addressTimer);
  addressTimer = setTimeout(() => {
    const hash = value ? `#${value}` : '';
    if (location.hash !== hash)
      history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
  }, 400);
});

function restoreAddress(): void {
  const saved = parseReaderAddress(location.hash);
  if (saved.guide === false) setGuideVisible(false);
  if (saved.simple === true && props.simpleReadingAvailable) setSimpleReading(true);
  if (saved.time !== undefined && props.format === 'audio') {
    initialTime.value = saved.time;
    fromTime(saved.time);
  } else if (saved.item) {
    goTo(saved.item, 'address');
  }
}

// --- Life cycle.

onMounted(() => {
  compactQuery = globalThis.matchMedia?.('(max-width: 1180px)');
  narrowQuery = globalThis.matchMedia?.('(max-width: 760px)');
  readWidth();
  compactQuery?.addEventListener?.('change', readWidth);
  narrowQuery?.addEventListener?.('change', readWidth);

  if (typeof ResizeObserver !== 'undefined') {
    topObserver = new ResizeObserver(() => (topHeight.value = top.value?.offsetHeight ?? 0));
    if (top.value) topObserver.observe(top.value);
    deskObserver = new ResizeObserver(fitSheets);
    if (desk.value) deskObserver.observe(desk.value);
  }
  topHeight.value = top.value?.offsetHeight ?? 0;

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('scrollend', onScrollEnd);
  // A pointer shortcut: the keyboard reaches every item through the navigation and the guide.
  content.value?.addEventListener('click', fromContent);
  content.value?.addEventListener('scroll', onScroll, { passive: true });
  content.value?.addEventListener('scrollend', onScrollEnd);

  if (props.syncAddress) restoreAddress();
  else if (props.focused && props.focused !== props.items[0]?.id)
    nextTick(() => scrollToItem(props.focused ?? '', 'start'));
});

onBeforeUnmount(() => {
  compactQuery?.removeEventListener?.('change', readWidth);
  narrowQuery?.removeEventListener?.('change', readWidth);
  topObserver?.disconnect();
  deskObserver?.disconnect();
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('scrollend', onScrollEnd);
  content.value?.removeEventListener('click', fromContent);
  content.value?.removeEventListener('scroll', onScroll);
  content.value?.removeEventListener('scrollend', onScrollEnd);
  if (frame) cancelAnimationFrame(frame);
  clearTimeout(resumeTimer);
  clearTimeout(addressTimer);
});

defineExpose<ContentReaderExposed>({ goTo: id => goTo(id, 'navigation') });
</script>

<style scoped lang="scss">
.storytype-content-reader {
  --storytype-content-reader-navigation-width: 260px;
  --storytype-content-reader-guide-width: 360px;

  display: flex;
  flex-direction: column;
  min-height: 100%;
  background: var(--storytype-content-reader-desk, #ecebe6);
  color: var(--storytype-content-reader-color, #1f2937);

  &__top {
    position: sticky;
    top: 0;
    z-index: 3;
  }

  &__toolbar {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    min-height: 56px;
    padding: 8px 24px;
    border-bottom: 1px solid var(--storytype-content-reader-line, #e3e6ef);
    background: var(--storytype-content-reader-toolbar, #ffffff);
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
  }

  &__body {
    display: grid;
    grid-template-columns:
      var(--storytype-content-reader-navigation-width)
      minmax(0, 1fr)
      var(--storytype-content-reader-guide-width);
    grid-template-areas: 'navigation content guide';
    align-items: start;
    gap: 24px;
    width: 100%;
    max-width: 1560px;
    margin: 0 auto;
    padding: 24px;
    box-sizing: border-box;
  }

  &--without-navigation &__body {
    grid-template-columns: minmax(0, 1fr) var(--storytype-content-reader-guide-width);
    grid-template-areas: 'content guide';
  }

  &--without-guide &__body {
    grid-template-columns: var(--storytype-content-reader-navigation-width) minmax(0, 1fr);
    grid-template-areas: 'navigation content';
  }

  &--without-navigation.storytype-content-reader--without-guide &__body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: 'content';
    max-width: 960px;
  }

  &__navigation {
    grid-area: navigation;
    position: sticky;
    top: calc(var(--storytype-content-reader-top) + 24px);
    max-height: calc(100dvh - var(--storytype-content-reader-top) - 48px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 12px;
    border-radius: 14px;
    background: var(--storytype-content-reader-panel, #ffffff);
    box-sizing: border-box;
  }

  &__close-drawer {
    display: none;
  }

  &__content {
    grid-area: content;
    min-width: 0;
  }

  &__guide {
    grid-area: guide;
    position: sticky;
    top: calc(var(--storytype-content-reader-top) + 24px);
    height: calc(100dvh - var(--storytype-content-reader-top) - 48px);
    display: flex;
    flex-direction: column;
  }

  &__item {
    padding: 28px 36px;
    background: var(--storytype-content-reader-paper, #ffffff);
    scroll-margin-top: calc(var(--storytype-content-reader-top) + 24px);
    border-left: 3px solid transparent;
    transition: border-color 0.2s ease;

    &:first-of-type {
      border-radius: 14px 14px 0 0;
    }

    &:last-of-type {
      border-radius: 0 0 14px 14px;
    }

    &--focused {
      border-left-color: var(--storytype-content-reader-accent, #2563eb);
    }
  }

  &__item-title {
    margin: 0 0 8px;
    font-size: 1.25rem;
    font-weight: 650;
    line-height: 1.3;
    letter-spacing: normal;
  }

  &__item :deep(h2),
  &__sheet :deep(h1),
  &__sheet :deep(h2) {
    font-weight: 650;
    letter-spacing: normal;
  }

  &__inline-guide {
    padding: 8px 0 16px;
  }

  // Sheets: paper on the desk, scaled to fit, printed one per page.
  &__desk {
    overflow: hidden;
  }

  &__sheets {
    display: grid;
    gap: 24px;
    justify-content: center;
    width: 794px;
    margin: 0 auto;
    transform-origin: top left;
  }

  &__sheet {
    position: relative;
    box-sizing: border-box;
    width: 794px;
    min-height: 1123px;
    padding: 76px 76px 96px;
    background: var(--storytype-content-reader-paper, #ffffff);
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12), 0 8px 24px rgba(15, 23, 42, 0.06);
  }

  &__sheet-footer {
    position: absolute;
    right: 76px;
    bottom: 40px;
    left: 76px;
    font-size: 0.75rem;
    text-align: right;
    color: var(--storytype-content-reader-muted, #6b7280);
  }

  &__audio,
  &__stage {
    padding: 28px;
    border-radius: 14px;
    background: var(--storytype-content-reader-paper, #ffffff);
  }

  &__open-guide {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 4;
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.2);
  }

  &__scrim {
    position: fixed;
    inset: 0;
    z-index: 4;
    background: rgba(15, 23, 42, 0.32);
  }

  // Areas: on wide screens each column scrolls on its own and the window stays still.
  @media (min-width: 1181px) {
    &--areas {
      height: 100dvh;
      min-height: 0;
    }

    &--areas &__body {
      flex: 1;
      min-height: 0;
      max-width: none;
    }

    &--areas &__navigation,
    &--areas &__content,
    &--areas &__guide {
      // Relative, and not static: what is taken out of the flow inside a column
      // (a label only for screen readers) stays in it and does not stretch the page.
      position: relative;
      top: 0;
      height: 100%;
      max-height: none;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    &--areas &__item {
      scroll-margin-top: 24px;
    }
  }

  // Compact: the navigation becomes a drawer.
  @media (max-width: 1180px) {
    &__body,
    &--without-guide &__body {
      grid-template-columns: minmax(0, 1fr) minmax(280px, 330px);
      grid-template-areas: 'content guide';
    }

    &--without-guide &__body,
    &--without-navigation.storytype-content-reader--without-guide &__body {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'content';
    }

    &__navigation {
      position: fixed;
      top: var(--storytype-content-reader-top);
      bottom: 0;
      left: 0;
      z-index: 5;
      width: min(320px, 86vw);
      max-height: none;
      border-radius: 0 14px 14px 0;
      box-shadow: 0 8px 32px rgba(15, 23, 42, 0.24);
      // Closed, it leaves the screen and the tab order; visibility waits for the slide.
      transform: translateX(-105%);
      visibility: hidden;
      transition:
        transform 0.2s ease,
        visibility 0s linear 0.2s;

      &--open {
        transform: none;
        visibility: visible;
        transition: transform 0.2s ease;
      }
    }

    &__close-drawer {
      display: inline-flex;
      margin: 0 0 4px auto;
    }
  }

  // Narrow: one column; the guide goes under the item or into a sheet.
  @media (max-width: 760px) {
    &__toolbar {
      padding: 8px 12px;
      gap: 10px;
    }

    &__body,
    &--without-navigation &__body,
    &--without-guide &__body {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'content';
      padding: 12px 8px 88px;
    }

    &__item {
      padding: 20px 18px;
    }

    &__guide--sheet {
      position: fixed;
      right: 8px;
      bottom: 8px;
      left: 8px;
      top: auto;
      z-index: 5;
      height: auto;
      max-height: 70vh;
      display: none;

      &.storytype-content-reader__guide--open {
        display: flex;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__item,
    &__navigation {
      transition: none;
    }
  }

  @media print {
    background: none;

    &__top,
    &__navigation,
    &__guide,
    &__inline-guide,
    &__open-guide,
    &__scrim {
      display: none !important;
    }

    &__body {
      display: block;
      padding: 0;
    }

    &__desk {
      height: auto !important;
      overflow: visible;
    }

    &__sheets {
      transform: none !important;
      gap: 0;
    }

    &__sheet {
      box-shadow: none;
      break-after: page;
    }
  }
}
</style>
