<template>
  <ContentReader
    class="storytype-use-case-reader"
    format="stage"
    scroll-mode="areas"
    mobile-guide="sheet"
    navigation-switch
    :items="items"
    :focused="focusedId"
    :simple-reading="simple"
    :simple-reading-available="hasPlainWords"
    :navigation-heading="viewTexts.stories(data.stories.length)"
    :guide-eyebrow="simple ? texts.plainWords : texts.storyInFocus"
    :labels="frameLabels"
    @update:focused="focus"
    @update:simple-reading="setSimple"
  >
    <template #header>
      <header class="storytype-use-case-reader__header">
        <h1 class="storytype-use-case-reader__title storytype-uc-heading">{{ data.title }}</h1>
        <p class="storytype-use-case-reader__lead">{{ data.lead }}</p>
      </header>
    </template>

    <template #toolbar-start>
      <fieldset class="storytype-use-case-reader__formats">
        <legend class="storytype-uc-sr-only">{{ texts.formatSwitch }}</legend>
        <button
          v-for="option in USE_CASE_READER_FORMATS"
          :key="option"
          type="button"
          class="storytype-use-case-reader__format"
          :class="{ 'storytype-use-case-reader__format--on': option === current }"
          :aria-pressed="option === current"
          :data-format="option"
          @click="setFormat(option)"
        >
          {{ texts.formats[option] }}
        </button>
      </fieldset>
    </template>

    <template v-if="$slots['toolbar-end']" #toolbar-end>
      <slot name="toolbar-end" />
    </template>

    <template #navigation-before>
      <div class="storytype-use-case-reader__facets">
        <FacetList
          :heading="texts.facets.actor"
          :entries="actorFacets"
          :selected="selectedOf('actor')"
          :count-label="texts.storiesPicked"
          @select="id => pick('actor', id)"
        />
        <FacetList
          v-if="memberFacets.length > 0"
          :heading="texts.facets.member"
          :entries="memberFacets"
          :selected="selectedOf('member')"
          :count-label="texts.storiesPicked"
          @select="id => pick('member', id)"
        >
          <template v-if="data.cast?.map" #before>
            <button
              type="button"
              class="storytype-use-case-reader__map-switch"
              :class="{ 'storytype-use-case-reader__map-switch--on': mapOpen }"
              :aria-pressed="mapOpen"
              data-cast-map-switch
              @click="toggleMap"
            >
              {{ texts.castMap }}
            </button>
          </template>
        </FacetList>
        <FacetList
          v-if="technologyFacets.length > 0"
          layout="chips"
          :heading="texts.facets.technology"
          :entries="technologyFacets"
          :selected="selectedOf('technology')"
          :count-label="texts.storiesPicked"
          @select="id => pick('technology', id)"
        />
        <FacetList
          v-if="taskFacets.length > 0"
          layout="chips"
          :heading="texts.facets.task"
          :entries="taskFacets"
          :selected="selectedOf('task')"
          :count-label="texts.storiesPicked"
          @select="id => pick('task', id)"
        />
        <button
          v-if="picked"
          type="button"
          class="storytype-use-case-reader__show-all"
          data-show-all
          @click="setFacet(null)"
        >
          {{ texts.showAll }}
        </button>
      </div>
    </template>

    <template #stage>
      <div v-if="current === 'line'" class="storytype-use-case-reader__line" data-stage="line">
        <CastMap
          v-if="mapOpen && data.cast?.map"
          :map="data.cast.map"
          :members="data.cast.members"
          :counts="memberCounts"
          :selected="selectedOf('member')"
          :labels="labels"
          @select="id => pick('member', id)"
        />
        <MapPanel
          v-model:filter="stationFilter"
          :data="data"
          :marked-badge="markedBadge"
          :labels="viewLabels"
        />
        <section class="storytype-use-case-reader__panel" :aria-labelledby="priorityTitleId">
          <h2 :id="priorityTitleId" class="storytype-use-case-reader__h2 storytype-uc-heading">
            {{ viewTexts.priorityOrder }}
          </h2>
          <PriorityList
            :priorities="data.priorities"
            :scenarios="data.scenarios"
            :use-cases="data.useCases"
            :stories="data.stories"
            :station-count="data.stations.length"
            :labels="viewLabels"
          />
        </section>
        <CastPanel
          v-if="data.cast"
          :cast="data.cast"
          :pending="data.pending"
          :stories="data.stories"
          :lit-member="selectedOf('member')"
          :labels="viewLabels"
          @go="focus"
        >
          <template v-if="$slots.appearance" #appearance="slot">
            <slot name="appearance" :member="slot.member" />
          </template>
        </CastPanel>
        <ScenarioSection
          v-for="entry in scenarios"
          :key="entry.scenario.id"
          :scenario="entry.scenario"
          :use-cases="entry.useCases"
          :stations="data.stations"
          :badges="data.badges"
          :priorities="data.priorities"
          :no-priority="data.noPriority"
          :filter="stationFilter"
          :branching="data.branching"
          :marked-badge="markedBadge"
          :lit-stories="litStories"
          :arrived-story="focusedId"
          :labels="viewLabels"
          @chip-click="chipClicked"
        />
      </div>
      <div v-else class="storytype-use-case-reader__document" data-stage="document">
        <DocumentToolbar
          class="storytype-use-case-reader__document-bar"
          :title="data.title"
          :sheets="sheetCount"
          :details="documentDetails"
          :print-mode="mode"
          :labels="labels"
          @update:print-mode="setMode"
          @print="print"
        />
        <StoryDocument
          :data="data"
          :focused="focusedId"
          :lit-stories="litStories"
          :print-mode="mode"
          :simple-reading="simple"
          :labels="labels"
          @focus="focus"
        >
          <template v-if="$slots['chapter-after']" #chapter-after="slot">
            <slot name="chapter-after" :chapter="slot.chapter" :position="slot.position" />
          </template>
          <template v-if="$slots.code" #code="slot">
            <slot name="code" :record="slot.record" />
          </template>
        </StoryDocument>
      </div>
    </template>

    <template #guide>
      <StoryGuide
        v-if="focusedStory"
        :story="focusedStory"
        :data="data"
        :simple-reading="simple"
        :labels="labels"
      >
        <template v-if="$slots.scene" #scene="slot">
          <slot name="scene" :story="slot.story" />
        </template>
      </StoryGuide>
    </template>
  </ContentReader>
</template>

<script setup lang="ts">
import type { PrintMode } from '../../../composables/use-print-mode/use-print-mode.types';
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, getCurrentInstance, ref, useId, watch } from 'vue';
import {
  actorFacetsOf,
  memberFacetsOf,
  pickedStoriesOf,
  readerItemsOf,
  sheetCountOf,
  taskFacetsOf,
  technologyFacetsOf,
  useCaseReaderLabels,
} from '../../../utils/use-case-reader/use-case-reader';
import {
  type StoryFacet,
  type StoryFacetKind,
  USE_CASE_READER_FORMATS,
  type UseCaseReaderFormat,
} from '../../../utils/use-case-reader/use-case-reader.types';
import { scenariosOf, useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import type { UseCaseFilter, UseCaseStory } from '../../../utils/use-case-view/use-case-view.types';
import CastMap from '../../molecules/cast-map/CastMap.vue';
import DocumentToolbar from '../../molecules/document-toolbar/DocumentToolbar.vue';
import FacetList from '../../molecules/facet-list/FacetList.vue';
import PriorityList from '../../molecules/priority-list/PriorityList.vue';
import StoryGuide from '../../molecules/story-guide/StoryGuide.vue';
import CastPanel from '../../organisms/cast-panel/CastPanel.vue';
import ContentReader from '../../organisms/content-reader/ContentReader.vue';
import MapPanel from '../../organisms/map-panel/MapPanel.vue';
import ScenarioSection from '../../organisms/scenario-section/ScenarioSection.vue';
import StoryDocument from '../../organisms/story-document/StoryDocument.vue';
import type { UseCaseReaderEmits, UseCaseReaderProps } from './UseCaseReader.types';

const props = withDefaults(defineProps<UseCaseReaderProps>(), {
  format: 'line',
  focused: undefined,
  facet: null,
  printMode: 'color',
  simpleReading: false,
  castMapOpen: false,
  markedBadge: undefined,
  labels: undefined,
  viewLabels: undefined,
  frameLabels: undefined,
});

const emit = defineEmits<UseCaseReaderEmits>();

const texts = computed(() => useCaseReaderLabels(props.labels));
const priorityTitleId = `storytype-use-case-reader-priority-${useId()}`;
const viewTexts = computed(() => useCaseLabels(props.viewLabels));

/* ---- The states: each follows its prop and tells the parent when it moves. ---- */
const current = ref<UseCaseReaderFormat>(props.format);
const focusedId = ref<string | undefined>(props.focused);
const picked = ref<StoryFacet>(props.facet);
const mode = ref<PrintMode>(props.printMode);
const simple = ref(props.simpleReading);
const mapOpen = ref(props.castMapOpen);

watch(
  () => props.format,
  value => {
    current.value = value;
  }
);
watch(
  () => props.focused,
  value => {
    focusedId.value = value;
  }
);
watch(
  () => props.facet,
  value => {
    picked.value = value;
  }
);
watch(
  () => props.printMode,
  value => {
    mode.value = value;
  }
);
watch(
  () => props.simpleReading,
  value => {
    simple.value = value;
  }
);
watch(
  () => props.castMapOpen,
  value => {
    mapOpen.value = value;
  }
);

const setFormat = (format: UseCaseReaderFormat): void => {
  current.value = format;
  emit('update:format', format);
};
const focus = (id: string | undefined): void => {
  focusedId.value = id;
  emit('update:focused', id);
};
const setFacet = (facet: StoryFacet): void => {
  picked.value = facet;
  emit('update:facet', facet);
};
const setMode = (printMode: PrintMode): void => {
  mode.value = printMode;
  emit('update:printMode', printMode);
};
const setSimple = (on: boolean): void => {
  simple.value = on;
  emit('update:simpleReading', on);
};
const toggleMap = (): void => {
  mapOpen.value = !mapOpen.value;
  emit('update:castMapOpen', mapOpen.value);
  if (mapOpen.value && current.value !== 'line') setFormat('line');
};

/* ---- What the stories are picked by. ---- */
const actorFacets = computed(() => actorFacetsOf(props.data));
const memberFacets = computed(() => memberFacetsOf(props.data));
const technologyFacets = computed(() => technologyFacetsOf(props.data));
const taskFacets = computed(() => taskFacetsOf(props.data, texts.value.citesNoStory));
const memberCounts = computed(() =>
  Object.fromEntries(memberFacets.value.map(entry => [entry.id, entry.count]))
);
const litStories = computed(() => pickedStoriesOf(props.data, picked.value));

const selectedOf = (kind: StoryFacetKind): string | null =>
  picked.value?.kind === kind ? picked.value.value : null;

/** Picking what is already picked lets go of it. */
const pick = (kind: StoryFacetKind, value: string): void =>
  setFacet(selectedOf(kind) === value ? null : { kind, value });

/* ---- The middle. ---- */
const items = computed(() => readerItemsOf(props.data));
const scenarios = computed(() => scenariosOf(props.data));
const stationFilter = ref<UseCaseFilter>(null);
const focusedStory = computed(() =>
  props.data.stories.find(story => story.id === (focusedId.value ?? items.value[0]?.id))
);
const hasPlainWords = computed(() => props.data.stories.some(story => story.plainWords));

const chipClicked = (story: UseCaseStory, event: MouseEvent): void => {
  event.preventDefault();
  focus(story.id);
};

/* ---- The document. ---- */
const sheetCount = computed(() => sheetCountOf(props.data));
const documentDetails = computed(() => {
  const record = props.data.document?.record;
  return record
    ? [`${texts.value.version} ${record.version}`, texts.value.statuses[record.status]]
    : [texts.value.draft];
});

const instance = getCurrentInstance();
const print = (): void => {
  emit('print');
  if (!instance?.vnode.props?.onPrint) window.print();
};
</script>

<style scoped>
.storytype-use-case-reader {
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
}

.storytype-use-case-reader {
  --storytype-content-reader-guide-width: 320px;
}

.storytype-use-case-reader__header {
  padding: 16px 24px 12px;
  background: var(--storytype-content-reader-desk, #ecebe6);
}

.storytype-use-case-reader__panel {
  padding: 16px;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 14px;
}

.storytype-use-case-reader__h2 {
  margin: 0 0 8px;
  font-size: 19px;
}

.storytype-use-case-reader__title {
  margin: 0;
  font-size: 26px;
  line-height: 1.2;
}

.storytype-use-case-reader__lead {
  max-width: 72ch;
  margin: 4px 0 0;
  font-size: 15px;
  line-height: 1.45;
  color: var(--storytype-uc-muted);
}

.storytype-use-case-reader__formats {
  display: flex;
  min-width: 0;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 999px;
}

.storytype-use-case-reader__format {
  min-height: 44px;
  padding: 0 16px;
  font: inherit;
  font-weight: 600;
  color: inherit;
  cursor: pointer;
  background: transparent;
  border: 0;
}

.storytype-use-case-reader__format--on {
  color: var(--storytype-uc-surface);
  background: var(--storytype-uc-primary);
}

.storytype-use-case-reader__facets {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-bottom: 18px;
}

.storytype-use-case-reader__map-switch,
.storytype-use-case-reader__show-all {
  min-height: 44px;
  padding: 0 12px;
  font: inherit;
  font-weight: 600;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 10px;
}

.storytype-use-case-reader__map-switch--on {
  color: var(--storytype-uc-surface);
  background: var(--storytype-uc-primary);
  border-color: var(--storytype-uc-primary);
}

.storytype-use-case-reader__show-all {
  font-weight: 400;
  color: var(--storytype-uc-muted);
  background: transparent;
  border: 1px dashed var(--storytype-uc-muted);
}

.storytype-use-case-reader__format:focus-visible,
.storytype-use-case-reader__map-switch:focus-visible,
.storytype-use-case-reader__show-all:focus-visible {
  outline: 3px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-use-case-reader__line,
.storytype-use-case-reader__document {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.storytype-use-case-reader__document {
  align-items: center;
}

.storytype-use-case-reader__document-bar {
  width: 100%;
  max-width: 794px;
}
</style>
