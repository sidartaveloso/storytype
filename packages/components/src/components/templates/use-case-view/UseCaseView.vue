<template>
  <div class="storytype-use-case-view">
    <main class="storytype-use-case-view__main">
      <h1 class="storytype-use-case-view__title storytype-uc-heading">{{ data.title }}</h1>
      <p class="storytype-use-case-view__lead">{{ data.lead }}</p>

      <MapPanel
        v-model:filter="filter"
        :data="data"
        :marked-badge="markedBadge"
        :labels="labels"
        @filtered="scrollToFirstScenario"
      />

      <SurfaceTable
        v-if="data.branching"
        :stages="data.branching.stages"
        :stories="data.stories"
        :selected="filter?.kind === 'surface' ? filter.value : null"
        :labels="labels"
        @select="chooseSurface"
        @go="goToStory"
      />

      <section class="storytype-use-case-view__panel" :aria-labelledby="priorityTitleId">
        <h2 :id="priorityTitleId" class="storytype-use-case-view__h2 storytype-uc-heading">
          {{ texts.priorityOrder }}
        </h2>
        <PriorityList
          :priorities="data.priorities"
          :scenarios="data.scenarios"
          :use-cases="data.useCases"
          :stories="data.stories"
          :station-count="data.stations.length"
          :labels="labels"
          @go="goToUseCase"
        >
          <template v-if="$slots['priority-before']" #before>
            <slot name="priority-before" />
          </template>
        </PriorityList>
      </section>

      <CastPanel
        v-if="data.cast"
        :cast="data.cast"
        :pending="data.pending"
        :stories="data.stories"
        :lit-member="litMember"
        :labels="labels"
        @enter="lightMember"
        @leave="lightMember(null)"
        @go="goToStory"
      >
        <template v-if="$slots.appearance" #appearance="{ member }">
          <slot name="appearance" :member="member" />
        </template>
      </CastPanel>

      <ScenarioSection
        v-for="entry in scenarios"
        :key="entry.scenario.id"
        :ref="element => keepSection(entry.scenario.id, element)"
        :scenario="entry.scenario"
        :use-cases="entry.useCases"
        :stations="data.stations"
        :badges="data.badges"
        :priorities="data.priorities"
        :no-priority="data.noPriority"
        :filter="filter"
        :branching="data.branching"
        :marked-badge="markedBadge"
        :lit-stories="litStories"
        :evidence-stories="evidenceStories"
        :arrived-story="arrivedStory"
        :open-use-cases="openUseCases[entry.scenario.id] ?? []"
        :labels="labels"
        @toggle="(useCaseId, open) => toggleUseCase(entry.scenario.id, useCaseId, open)"
        @chip-enter="(story, element, useCase) => showCard(story, element, useCase)"
        @chip-focus="(story, element, useCase) => showCard(story, element, useCase)"
        @chip-leave="hideCardSoon"
        @chip-blur="hideCardSoon"
        @chip-click="chipClicked"
        @story-enter="storyEntered"
        @story-leave="hideTrailSoon"
        @evidence="story => openViewer(story.id, 0)"
      />
    </main>

    <StoryCard
      v-if="card"
      :id="cardId"
      :story="card.story"
      :stations="data.stations"
      :use-case-title="card.useCase.title"
      :anchor="card.anchor"
      :labels="labels"
      @enter="cancelCardHide"
      @leave="hideCardSoon"
      @go="story => goToStory(story.id)"
    />

    <EvidenceTrail
      v-if="trail && data.evidences"
      :story-id="trail.story"
      :evidences="data.evidences.stories[trail.story] ?? []"
      :station-count="data.stations.length"
      :moment="data.evidences.moment"
      :centers="trail.centers"
      :container="trail.container"
      :row="trail.row"
      :visible="trail.visible"
      :labels="labels"
      @open="station => openViewerAt(trail?.story ?? '', station)"
      @enter="cancelTrailTimers"
      @leave="hideTrailSoon"
    />

    <EvidenceViewer
      v-if="data.evidences && viewer.story"
      v-model:open="viewer.open"
      v-model:index="viewer.index"
      :story-id="viewer.story"
      :evidences="data.evidences.stories[viewer.story] ?? []"
      :generated-at="data.evidences.generatedAt"
      :commit="data.evidences.commit"
      :labels="labels"
      :image-viewer-labels="imageViewerLabels"
    />
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId } from 'vue';
import {
  scenariosOf,
  useCaseAnchor,
  useCaseFits,
  useCaseLabels,
} from '../../../utils/use-case-view/use-case-view';
import type {
  CastMember,
  UseCase,
  UseCaseFilter,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';
import EvidenceTrail from '../../molecules/evidence-trail/EvidenceTrail.vue';
import EvidenceViewer from '../../molecules/evidence-viewer/EvidenceViewer.vue';
import PriorityList from '../../molecules/priority-list/PriorityList.vue';
import StoryCard from '../../molecules/story-card/StoryCard.vue';
import SurfaceTable from '../../molecules/surface-table/SurfaceTable.vue';
import CastPanel from '../../organisms/cast-panel/CastPanel.vue';
import MapPanel from '../../organisms/map-panel/MapPanel.vue';
import type { ScenarioSectionExposed } from '../../organisms/scenario-section/ScenarioSection.types';
import ScenarioSection from '../../organisms/scenario-section/ScenarioSection.vue';
import type { UseCaseViewProps } from './UseCaseView.types';

const props = withDefaults(defineProps<UseCaseViewProps>(), {
  labels: undefined,
  imageViewerLabels: undefined,
  markedBadge: undefined,
  switchDelay: 450,
  trailHideDelay: 220,
  cardHideDelay: 180,
});

const texts = computed(() => useCaseLabels(props.labels));
const scenarios = computed(() => scenariosOf(props.data));
const evidenceStories = computed(() => Object.keys(props.data.evidences?.stories ?? {}));
const priorityTitleId = `storytype-use-case-view-priority-${useId()}`;
const cardId = `storytype-use-case-view-card-${useId()}`;

const filter = ref<UseCaseFilter>(null);

/* ---- The sections, to reach a use case card. ---- */
const sections = new Map<string, ScenarioSectionExposed>();
const keepSection = (scenario: string, element: unknown): void => {
  if (element) sections.set(scenario, element as ScenarioSectionExposed);
  else sections.delete(scenario);
};

/* ---- Open use cases (their list of stories). ---- */
const openUseCases = reactive<Record<string, string[]>>({});
const toggleUseCase = (scenario: string, useCase: string, open: boolean): void => {
  const current = new Set(openUseCases[scenario] ?? []);
  if (open) current.add(useCase);
  else current.delete(useCase);
  openUseCases[scenario] = [...current];
};

/* ---- Going to a story or to a use case. ---- */
const arrivedStory = ref<string | undefined>(undefined);
const storyById = computed(() => new Map(props.data.stories.map(story => [story.id, story])));

const goToStory = async (id: string): Promise<void> => {
  const story = storyById.value.get(id);
  if (!story) return;
  hideCard();
  toggleUseCase(story.scenario, story.useCase, true);
  await nextTick();
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  arrivedStory.value = undefined;
  await nextTick();
  arrivedStory.value = id;
  history.replaceState(history.state, '', `#${id}`);
};

const goToUseCase = (anchor: string): void => {
  const useCase = props.data.useCases.find(item => useCaseAnchor(item) === anchor);
  if (useCase)
    filter.value = useCaseFits(storiesOf(useCase), filter.value, props.data.branching)
      ? filter.value
      : null;
};

const storiesOf = (useCase: UseCase): UseCaseStory[] =>
  props.data.stories.filter(
    story => story.scenario === useCase.scenario && story.useCase === useCase.id
  );

const chooseSurface = (surface: string): void => {
  const on = filter.value?.kind === 'surface' && filter.value.value === surface;
  filter.value = on ? null : { kind: 'surface', value: surface };
  if (!on) void scrollToFirstScenario();
};

const scrollToFirstScenario = async (): Promise<void> => {
  await nextTick();
  const first = scenarios.value.find(entry =>
    entry.useCases.some(item => useCaseFits(item.stories, filter.value, props.data.branching))
  );
  if (first)
    document
      .getElementById(first.scenario.id)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
};

/* ---- The card over a chip. ---- */
interface OpenCard {
  readonly story: UseCaseStory;
  readonly useCase: UseCase;
  readonly anchor: DOMRect;
  readonly element: HTMLElement;
}
const card = ref<OpenCard | null>(null);
let cardTimer: ReturnType<typeof setTimeout> | undefined;
const noFinePointer =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(hover: none)')
    : undefined;

const cancelCardHide = (): void => clearTimeout(cardTimer);

const hideCard = (): void => {
  cancelCardHide();
  card.value?.element.removeAttribute('aria-describedby');
  card.value = null;
  lightStoryMembers(null);
};

const hideCardSoon = (): void => {
  cancelCardHide();
  cardTimer = setTimeout(hideCard, props.cardHideDelay);
};

const showCard = (story: UseCaseStory, element: HTMLElement, useCase: UseCase): void => {
  cancelCardHide();
  if (card.value && card.value.element !== element)
    card.value.element.removeAttribute('aria-describedby');
  card.value = { story, useCase, anchor: element.getBoundingClientRect(), element };
  element.setAttribute('aria-describedby', cardId);
  lightStoryMembers(story.id);
};

const chipClicked = (story: UseCaseStory, event: MouseEvent, useCase: UseCase): void => {
  event.preventDefault();
  if (noFinePointer?.matches) {
    const element = event.currentTarget as HTMLElement;
    if (card.value?.story.id === story.id) hideCard();
    else showCard(story, element, useCase);
    return;
  }
  void goToStory(story.id);
};

/* ---- The cast lights up its stories, and a chip its characters. ---- */
const litMember = ref<string | null>(null);
const litStories = ref<readonly string[]>([]);

const lightMember = (member: CastMember | null): void => {
  litMember.value = member?.id ?? null;
  litStories.value = member ? member.stories.map(item => item.story) : [];
};

const lightStoryMembers = (storyId: string | null): void => {
  // A character in focus wins over the chip under the mouse.
  if (litStories.value.length > 0) return;
  const member = storyId
    ? props.data.cast?.members.find(item => item.stories.some(entry => entry.story === storyId))
    : undefined;
  litMember.value = member?.id ?? null;
};

/* ---- The evidence trail over a story, and the enlarged capture. ---- */
interface OpenTrail {
  readonly story: string;
  readonly centers: readonly number[];
  readonly container: DOMRect;
  readonly row: DOMRect;
  readonly visible: boolean;
}
const trail = ref<OpenTrail | null>(null);
let trailHideTimer: ReturnType<typeof setTimeout> | undefined;
let trailSwitchTimer: ReturnType<typeof setTimeout> | undefined;

const cancelTrailTimers = (): void => {
  clearTimeout(trailHideTimer);
  clearTimeout(trailSwitchTimer);
};

const hideTrail = (): void => {
  if (trail.value) trail.value = { ...trail.value, visible: false };
};

const hideTrailSoon = (): void => {
  cancelTrailTimers();
  trailHideTimer = setTimeout(hideTrail, props.trailHideDelay);
};

const showTrail = (story: UseCaseStory, element: HTMLElement, useCase: UseCase): void => {
  cancelTrailTimers();
  const useCaseCard = sections.get(useCase.scenario)?.card(useCase.id);
  const article = useCaseCard?.element();
  if (!useCaseCard || !article) return;
  trail.value = {
    story: story.id,
    centers: useCaseCard.markerCenters(),
    container: article.getBoundingClientRect(),
    row: element.getBoundingClientRect(),
    visible: true,
  };
};

const storyEntered = (story: UseCaseStory, element: HTMLElement, useCase: UseCase): void => {
  if (!props.data.evidences?.stories[story.id]) return;
  cancelTrailTimers();
  const shown = trail.value?.visible ? trail.value.story : null;
  if (shown === null || shown === story.id) {
    showTrail(story, element, useCase);
    return;
  }
  trailSwitchTimer = setTimeout(() => showTrail(story, element, useCase), props.switchDelay);
};

const viewer = reactive<{ open: boolean; index: number; story: string }>({
  open: false,
  index: 0,
  story: '',
});

const openViewer = (story: string, index: number): void => {
  viewer.story = story;
  viewer.index = index;
  viewer.open = true;
};

const openViewerAt = (story: string, station: number): void => {
  const index = (props.data.evidences?.stories[story] ?? []).findIndex(
    item => item.station === station
  );
  if (index >= 0) openViewer(story, index);
};

/* ---- Closing what floats. ---- */
const onScroll = (): void => {
  hideCard();
  cancelTrailTimers();
  hideTrail();
};
const onKey = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && !viewer.open) hideCard();
};
const onClick = (event: MouseEvent): void => {
  const target = event.target as Element | null;
  if (!card.value || !target) return;
  if (target.closest(`#${cardId}`) || target.closest('.storytype-story-chip')) return;
  hideCard();
};

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKey);
  document.addEventListener('click', onClick);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  document.removeEventListener('keydown', onKey);
  document.removeEventListener('click', onClick);
  cancelCardHide();
  cancelTrailTimers();
});
</script>

<style scoped>
.storytype-use-case-view {
  background: var(--storytype-uc-background);
  color: var(--storytype-uc-text);
  font: 15px / 1.5 var(--storytype-uc-font);
}

.storytype-use-case-view :deep(*) {
  box-sizing: border-box;
}

.storytype-use-case-view :deep(a) {
  color: var(--storytype-uc-primary);
}

.storytype-use-case-view__main {
  max-width: 1240px;
  margin: 0 auto;
  padding: 24px 16px 64px;
}

.storytype-use-case-view__title {
  font-size: 26px;
  line-height: 1.5;
  margin: 0 0 6px;
}

.storytype-use-case-view__lead {
  margin: 0;
  color: var(--storytype-uc-muted);
  max-width: 78ch;
}

.storytype-use-case-view__panel {
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
  padding: 16px;
  margin-top: 16px;
}

.storytype-use-case-view__h2 {
  font-size: 21px;
  line-height: 1.5;
  margin: 0 0 4px;
}
</style>
