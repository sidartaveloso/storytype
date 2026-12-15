<template>
  <Teleport :to="teleportTo ?? 'body'" :disabled="teleportTo === null">
    <div v-if="shown" class="storytype-guided-tour" :data-tour="script.id">
      <div class="storytype-guided-tour__veil" aria-hidden="true" />
      <div
        class="storytype-guided-tour__spotlight"
        :class="{ 'storytype-guided-tour__spotlight--none': !layout.spotlight }"
        :style="spotlightStyle"
        aria-hidden="true"
      />
      <section
        v-show="!waiting"
        ref="balloon"
        class="storytype-guided-tour__balloon"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="textId"
        tabindex="-1"
        :style="balloonStyle"
      >
        <q-btn
          class="storytype-guided-tour__close"
          flat
          round
          dense
          icon="close"
          :aria-label="texts.close"
          @click="close"
        />
        <div aria-live="polite" aria-atomic="true">
          <p class="storytype-guided-tour__position">{{ positionText }}</p>
          <h2 :id="titleId" class="storytype-guided-tour__title">{{ step?.title }}</h2>
          <div :id="textId" class="storytype-guided-tour__text">
            <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
          </div>
        </div>
        <div class="storytype-guided-tour__footer">
          <div class="storytype-guided-tour__dots" aria-hidden="true">
            <span
              v-for="(_, i) in script.steps"
              :key="i"
              class="storytype-guided-tour__dot"
              :class="{ 'storytype-guided-tour__dot--current': i === current }"
            />
          </div>
          <q-btn
            class="storytype-guided-tour__previous"
            outline
            no-caps
            :label="texts.previous"
            :style="{ visibility: current > 0 ? 'visible' : 'hidden' }"
            @click="previous"
          />
          <q-btn
            class="storytype-guided-tour__next"
            unelevated
            no-caps
            color="primary"
            :label="nextText"
            @click="next"
          />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { isTourStepOnScreen } from './find-missing-tour-targets';
import type {
  GuidedTourBox,
  GuidedTourEmits,
  GuidedTourExposed,
  GuidedTourLayout,
  GuidedTourOutcome,
  GuidedTourProps,
  GuidedTourStorage,
} from './GuidedTour.types';
import { DEFAULT_GUIDED_TOUR_LABELS } from './GuidedTour.types';
import {
  centerTheBalloon,
  fixedHeaderBottom,
  isTourElementShown,
  placeAroundTheTarget,
  queryTourElement,
  sectionHeadingOf,
  targetNeedsScrolling,
  unionOfBoxes,
  waitForTourElement,
} from './guided-tour-layout';
import {
  defaultGuidedTourStorage,
  dropHeldGuidedTour,
  holdGuidedTour,
  isGuidedTourHeld,
  readGuidedTourMemory,
  rememberGuidedTour,
  takeHeldGuidedTour,
} from './guided-tour-memory';

const props = withDefaults(defineProps<GuidedTourProps>(), {
  screen: undefined,
  autoStart: true,
  labels: () => ({}),
  formatPosition: (current: number, total: number) => `${current} of ${total}`,
  storage: undefined,
  targetTimeout: 1500,
  fixedHeader: '.q-header',
  teleportTo: 'body',
});

const open = defineModel<boolean>('open', { default: false });
const emit = defineEmits<GuidedTourEmits>();

const titleId = useId();
const textId = useId();

const shown = ref(false);
const running = ref(false);
const waiting = ref(false);
const current = ref(-1);
const layout = ref<GuidedTourLayout>({ spotlight: null, balloon: { top: 0, left: 0 } });
const balloon = ref<HTMLElement | null>(null);

let target: HTMLElement | null = null;
let pressed: HTMLElement | null = null;
let startScreen: string | undefined;
let returnFocus: HTMLElement | null = null;
let turn = 0;
let settleTimer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;

const calm =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const texts = computed(() => ({ ...DEFAULT_GUIDED_TOUR_LABELS, ...props.labels }));
const steps = computed(() => props.script.steps);
const step = computed(() => steps.value[current.value]);
const paragraphs = computed(() => {
  const text = step.value?.text ?? [];
  return typeof text === 'string' ? [text] : [...text];
});
const positionText = computed(() =>
  current.value >= 0 ? props.formatPosition(current.value + 1, steps.value.length) : ''
);
const nextText = computed(() => {
  const now = step.value;
  if (!now) return texts.value.next;
  if (now.nextLabel) return now.nextLabel;
  const following = steps.value[current.value + 1];
  if (!following) return texts.value.finish;
  return isTourStepOnScreen(following, props.screen) ? texts.value.next : texts.value.continue;
});

const px = (value: number) => `${Math.round(value)}px`;
const spotlightStyle = computed(() => {
  const spot = layout.value.spotlight;
  return spot
    ? { top: px(spot.top), left: px(spot.left), width: px(spot.width), height: px(spot.height) }
    : {};
});
const balloonStyle = computed(() => ({
  top: px(layout.value.balloon.top),
  left: px(layout.value.balloon.left),
}));

function storage(): GuidedTourStorage | null {
  return props.storage === undefined ? defaultGuidedTourStorage() : props.storage;
}

function setRunning(value: boolean) {
  running.value = value;
  if (open.value !== value) open.value = value;
}

function firstStepOfThisScreen(): number {
  if (props.screen === undefined || props.screen === props.script.startScreen) return 0;
  const index = steps.value.findIndex(s => s.screen === props.screen);
  return index >= 0 ? index : 0;
}

function start(index?: number) {
  if (typeof document === 'undefined' || steps.value.length === 0) return;
  if (!running.value) {
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    startScreen = props.screen;
  }
  dropHeldGuidedTour(props.script.id);
  setRunning(true);
  void go(Math.min(Math.max(index ?? firstStepOfThisScreen(), 0), steps.value.length - 1), 1);
}

function close() {
  if (running.value) finish('skipped');
}

function next() {
  if (waiting.value || current.value < 0) return;
  if (current.value >= steps.value.length - 1) finish('completed');
  else void go(current.value + 1, 1);
}

function previous() {
  if (waiting.value || current.value <= 0) return;
  void go(current.value - 1, -1);
}

async function go(index: number, direction: 1 | -1, from = current.value): Promise<void> {
  const now = steps.value[index];
  if (!now) return;
  const thisTurn = ++turn;
  releasePressed();
  if (!isTourStepOnScreen(now, props.screen)) {
    waitForTheScreen(index, now.screen as string);
    return;
  }
  show();
  waiting.value = true;
  if (now.open) await press(now.open);
  if (thisTurn !== turn) return;
  const found = now.target ? await waitForTourElement(now.target, props.targetTimeout) : null;
  if (thisTurn !== turn) return;
  if (now.target && (!found || !isTourElementShown(found))) {
    skip(index, direction, from);
    return;
  }
  current.value = index;
  target = found;
  waiting.value = false;
  emit('step', index, now);
  await nextTick();
  if (thisTurn !== turn) return;
  if (found) bringIntoView(found);
  place();
  settle(thisTurn);
  balloon.value?.focus({ preventScroll: true });
}

function skip(index: number, direction: 1 | -1, from: number) {
  const following = index + direction;
  if (following >= 0 && following < steps.value.length) void go(following, direction, from);
  else if (direction < 0 && from >= 0 && from !== index) void go(from, 1, from);
  else finish('completed');
}

function waitForTheScreen(index: number, screen: string) {
  holdGuidedTour(props.script.id, { screen, step: index, startScreen, heldAt: Date.now() });
  hide();
  current.value = -1;
  emit('navigate', { screen, step: index });
}

function finish(outcome: GuidedTourOutcome) {
  const index = Math.max(current.value, 0);
  turn++;
  releasePressed();
  dropHeldGuidedTour(props.script.id);
  rememberGuidedTour(storage(), props.script.id, outcome);
  hide();
  current.value = -1;
  setRunning(false);
  emit('finish', { outcome, step: index, startScreen });
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  returnFocus = null;
}

async function press(selector: string) {
  const button = queryTourElement(selector);
  if (!button) return;
  pressed = button;
  await new Promise(resolve => setTimeout(resolve, 0));
  if (pressed === button && button.getAttribute('aria-expanded') !== 'true') button.click();
}

function releasePressed() {
  const button = pressed;
  pressed = null;
  if (!button) return;
  const expanded = button.getAttribute('aria-expanded');
  if (expanded === 'true') button.click();
  else if (expanded === null) pressOutside();
}

function pressOutside() {
  for (const type of ['pointerdown', 'mousedown'] as const) {
    document.body.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));
  }
}

function litElements(element: HTMLElement): Element[] {
  const lit: Element[] = [element];
  const heading = sectionHeadingOf(element);
  if (heading) lit.push(heading);
  if (pressed && pressed !== element && !element.contains(pressed)) lit.push(pressed);
  return lit;
}

function boxOf(elements: readonly Element[]): GuidedTourBox {
  return unionOfBoxes(elements.map(e => e.getBoundingClientRect()));
}

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight };
}

function balloonSize() {
  return { width: balloon.value?.offsetWidth ?? 0, height: balloon.value?.offsetHeight ?? 0 };
}

function bringIntoView(element: HTMLElement) {
  const topInset = fixedHeaderBottom(props.fixedHeader, element);
  const box = boxOf(litElements(element));
  if (!targetNeedsScrolling(box, balloonSize(), viewport(), topInset)) return;
  const tall = box.height > (window.innerHeight - topInset - 32) * 0.7;
  const lead = (tall ? sectionHeadingOf(element) : null) ?? element;
  if (typeof lead.scrollIntoView !== 'function') return;
  const marked = lead as HTMLElement;
  const scrollMargin = marked.style.scrollMarginTop;
  marked.style.scrollMarginTop = `${topInset + 16}px`;
  lead.scrollIntoView({ block: tall ? 'start' : 'center', behavior: calm ? 'auto' : 'smooth' });
  marked.style.scrollMarginTop = scrollMargin;
}

function place() {
  if (!shown.value || waiting.value || !balloon.value) return;
  const now = step.value;
  if (target && !target.isConnected && now?.target) target = queryTourElement(now.target);
  if (!target) {
    layout.value = centerTheBalloon(balloonSize(), viewport());
    return;
  }
  layout.value = placeAroundTheTarget(
    boxOf(litElements(target)),
    balloonSize(),
    viewport(),
    fixedHeaderBottom(props.fixedHeader, target)
  );
}

function schedulePlacing() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    place();
  });
}

function settle(thisTurn: number) {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(
    () => {
      if (thisTurn === turn) place();
    },
    calm ? 0 : 420
  );
}

function focusables(): HTMLElement[] {
  return Array.from(balloon.value?.querySelectorAll<HTMLElement>('button') ?? []).filter(
    b => !b.hasAttribute('disabled') && getComputedStyle(b).visibility !== 'hidden'
  );
}

function keepTheFocusInside(event: KeyboardEvent) {
  const list = focusables();
  if (list.length === 0) return;
  const first = list[0];
  const last = list[list.length - 1];
  const active = document.activeElement;
  const inside = !!active && !!balloon.value?.contains(active);
  if (event.shiftKey && (!inside || active === first || active === balloon.value)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}

function onKeydown(event: KeyboardEvent) {
  if (!shown.value) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    close();
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    next();
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    previous();
  } else if (event.key === 'Tab') {
    keepTheFocusInside(event);
  }
}

function show() {
  if (shown.value) return;
  shown.value = true;
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', schedulePlacing);
  document.addEventListener('scroll', schedulePlacing, { capture: true, passive: true });
}

function hide() {
  clearTimeout(settleTimer);
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  waiting.value = false;
  target = null;
  if (!shown.value) return;
  shown.value = false;
  document.removeEventListener('keydown', onKeydown);
  window.removeEventListener('resize', schedulePlacing);
  document.removeEventListener('scroll', schedulePlacing, { capture: true });
}

function resumeOrStartOnItsOwn() {
  const held = takeHeldGuidedTour(props.script.id, props.screen);
  if (held) {
    startScreen = held.startScreen;
    setRunning(true);
    void go(held.step, 1, -1);
    return;
  }
  if (running.value && !shown.value && !isGuidedTourHeld(props.script.id)) {
    setRunning(false);
    return;
  }
  if (running.value || !props.autoStart) return;
  const { startScreen: home } = props.script;
  if (home !== undefined && home !== props.screen) return;
  if (readGuidedTourMemory(storage(), props.script.id).seen) return;
  start(0);
}

watch(
  () => props.screen,
  () => {
    const now = step.value;
    if (shown.value && now && !isTourStepOnScreen(now, props.screen)) {
      finish('skipped');
      return;
    }
    resumeOrStartOnItsOwn();
  }
);

watch(
  () => props.script.id,
  () => {
    turn++;
    releasePressed();
    hide();
    current.value = -1;
    setRunning(false);
    resumeOrStartOnItsOwn();
  }
);

watch(open, value => {
  if (value && !running.value) start();
  else if (!value && running.value) close();
});

onMounted(() => {
  if (open.value && !running.value) start();
  else resumeOrStartOnItsOwn();
});

onBeforeUnmount(() => {
  turn++;
  hide();
});

defineExpose<GuidedTourExposed>({ start, close });
</script>

<style scoped lang="scss">
$accent: var(--storytype-guided-tour-accent, var(--q-primary, #2c3f91));
$surface: var(--storytype-guided-tour-surface, #fff);
$text: var(--storytype-guided-tour-text, #1b2f39);
$muted: var(--storytype-guided-tour-muted, #52606a);
$veil: var(--storytype-guided-tour-veil, rgb(10 22 30 / 62%));
$ring: var(--storytype-guided-tour-ring, #fff);

.storytype-guided-tour {
  position: fixed;
  inset: 0;
  z-index: var(--storytype-guided-tour-z-index, 9000);

  &__veil {
    position: absolute;
    inset: 0;
  }

  &__spotlight {
    position: fixed;
    border-radius: 12px;
    box-shadow: 0 0 0 9999px $veil;
    outline: 2px solid $ring;
    pointer-events: none;
    transition:
      top 0.3s ease,
      left 0.3s ease,
      width 0.3s ease,
      height 0.3s ease;

    &--none {
      top: 50%;
      left: 50%;
      width: 0;
      height: 0;
      outline: 0;
    }
  }

  &__balloon {
    position: fixed;
    box-sizing: border-box;
    width: min(380px, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    overflow-y: auto;
    padding: 18px 20px 16px;
    border-radius: 14px;
    background: $surface;
    color: $text;
    box-shadow: 0 18px 48px rgb(0 0 0 / 28%);
    font-size: 15.5px;
    line-height: 1.5;
    transition:
      top 0.3s ease,
      left 0.3s ease;

    &:focus {
      outline: none;
    }

    &:focus-visible {
      outline: 2px solid $accent;
      outline-offset: 2px;
    }
  }

  &__close {
    position: absolute;
    top: 6px;
    right: 6px;
    color: $muted;
  }

  &__position {
    margin: 0 0 4px;
    color: $accent;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.05em;
    line-height: 1.5;
    text-transform: uppercase;
  }

  &__title {
    margin: 0 36px 6px 0;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: normal;
    line-height: 1.25;
  }

  &__text p {
    margin: 0 0 8px;
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
  }

  &__dots {
    display: flex;
    gap: 5px;
    margin-right: auto;
  }

  &__dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: color-mix(in srgb, $text 20%, transparent);

    &--current {
      width: 18px;
      border-radius: 4px;
      background: $accent;
    }
  }

  @media (max-width: 520px) {
    &__balloon {
      padding: 16px 16px 14px;
    }

    &__dots {
      flex-basis: 100%;
      margin-bottom: 2px;
    }

    &__next {
      flex: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &__spotlight,
    &__balloon {
      transition: none;
    }
  }

  @media print {
    display: none;
  }
}
</style>
