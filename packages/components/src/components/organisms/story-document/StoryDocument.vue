<template>
  <div
    class="storytype-story-document"
    :class="`storytype-story-document--${printMode}`"
    :data-print-mode="printMode"
  >
    <article class="storytype-story-document__sheet" :aria-label="data.title" data-sheet="cover">
      <DocumentCover
        :title="data.title"
        :lead="data.lead"
        :content="content"
        :record="record"
        :labels="labels"
      />
      <SheetFooter :position="1" />
    </article>

    <article
      class="storytype-story-document__sheet"
      :aria-labelledby="definitionsId"
      data-sheet="definitions"
    >
      <h2 :id="definitionsId" class="storytype-story-document__title storytype-uc-heading">
        {{ texts.definitions }}
      </h2>
      <p class="storytype-story-document__lead">{{ texts.definitionsLead }}</p>
      <dl class="storytype-story-document__definitions">
        <div v-if="data.document" class="storytype-story-document__definition">
          <dt>
            <MarkedText
              :segments="[{ text: data.document.system, mark: 'system' }]"
              :labels="labels"
            />
          </dt>
          <dd>{{ data.document.systemMeaning }}</dd>
        </div>
        <div v-for="actor in actors" :key="actor.name" class="storytype-story-document__definition">
          <dt>
            <MarkedText :segments="[{ text: actor.name, mark: 'actor' }]" :labels="labels" />
          </dt>
          <dd>
            <template v-for="member in actor.members" :key="member.id">
              {{ texts.inTheCast(member.name, member.role) }}
            </template>
          </dd>
        </div>
        <div
          v-for="technology in data.technologies ?? []"
          :key="technology.id"
          class="storytype-story-document__definition"
        >
          <dt>
            <MarkedText
              :segments="[{ text: technology.label, mark: 'technology' }]"
              :labels="labels"
            />
          </dt>
          <dd>{{ technology.description }}</dd>
        </div>
        <div
          v-for="entry in data.glossary"
          :key="entry.term"
          class="storytype-story-document__definition"
        >
          <dt>
            <MarkedText :segments="[{ text: entry.term, mark: 'term' }]" :labels="labels" />
          </dt>
          <dd>{{ entry.meaning }}</dd>
        </div>
      </dl>
      <SheetFooter :position="2" />
    </article>

    <article
      v-for="(chapter, index) in chapters"
      :key="chapter.scenario.id"
      class="storytype-story-document__sheet"
      :aria-labelledby="`${chapterId}-${index}`"
      :data-sheet="chapter.scenario.id"
    >
      <header class="storytype-story-document__chapter">
        <p class="storytype-story-document__kicker">{{ texts.chapter(index + 1) }}</p>
        <h2
          :id="`${chapterId}-${index}`"
          class="storytype-story-document__title storytype-uc-heading"
        >
          {{ chapter.scenario.title }}
        </h2>
        <p class="storytype-story-document__lead">{{ chapter.scenario.summary }}</p>
      </header>
      <ol class="storytype-story-document__clauses">
        <li v-for="story in chapter.stories" :key="story.id">
          <button
            type="button"
            class="storytype-story-document__clause"
            :class="{
              'storytype-story-document__clause--focused': story.id === focused,
              'storytype-story-document__clause--lit': litStories.includes(story.id),
              'storytype-story-document__clause--dimmed': litStories.length > 0 && !litStories.includes(story.id),
            }"
            :aria-pressed="story.id === focused"
            :data-reader-item="story.id"
            @click="emit('focus', story.id)"
          >
            <span class="storytype-story-document__number">{{ story.id }}</span>
            <span v-if="simpleReading && story.plainWords" class="storytype-story-document__text"
              >{{ story.plainWords }}</span
            >
            <MarkedText
              v-else
              class="storytype-story-document__text"
              :segments="segmentsOf(story)"
              :labels="labels"
            />
          </button>
        </li>
      </ol>
      <slot name="chapter-after" :chapter="chapter" :position="index + 1" />
      <SheetFooter :position="index + 3" />
    </article>

    <article
      v-if="record"
      class="storytype-story-document__sheet"
      :aria-label="texts.authenticity"
      data-sheet="authenticity"
    >
      <DocumentAuthenticity :record="record" :content="content" :labels="labels">
        <template v-if="$slots.code" #code="slot">
          <slot name="code" :record="slot.record" />
        </template>
      </DocumentAuthenticity>
      <SheetFooter :position="total" />
    </article>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, h, useId } from 'vue';
import {
  chaptersOf,
  segmentsOf,
  sheetCountOf,
  useCaseReaderLabels,
} from '../../../utils/use-case-reader/use-case-reader';
import DocumentAuthenticity from '../../molecules/document-authenticity/DocumentAuthenticity.vue';
import DocumentCover from '../../molecules/document-cover/DocumentCover.vue';
import MarkedText from '../../molecules/marked-text/MarkedText.vue';
import type { StoryDocumentEmits, StoryDocumentProps } from './StoryDocument.types';

const props = withDefaults(defineProps<StoryDocumentProps>(), {
  focused: undefined,
  litStories: () => [],
  printMode: 'color',
  simpleReading: false,
  labels: undefined,
});

const emit = defineEmits<StoryDocumentEmits>();
const definitionsId = `storytype-story-document-definitions-${useId()}`;
const chapterId = `storytype-story-document-chapter-${useId()}`;

const texts = computed(() => useCaseReaderLabels(props.labels));
const chapters = computed(() => chaptersOf(props.data));
const total = computed(() => sheetCountOf(props.data));
const record = computed(() => props.data.document?.record);
const content = computed(() =>
  texts.value.storiesInChapters(props.data.stories.length, chapters.value.length)
);

/** Who acts in the stories, with the characters that play each. */
const actors = computed(() =>
  [...new Set(props.data.stories.map(story => story.actor))].map(name => ({
    name,
    members: (props.data.cast?.members ?? []).filter(member => member.actor === name),
  }))
);

/** The foot of every sheet: the document, its identifier and the position of the sheet. */
const SheetFooter = (footer: { position: number }) =>
  h('footer', { class: 'storytype-story-document__footer' }, [
    h('span', props.data.title),
    record.value
      ? h('span', { class: 'storytype-story-document__code' }, record.value.identifier)
      : h('span', texts.value.draft),
    h('span', texts.value.sheetOf(footer.position, total.value)),
  ]);
</script>

<style scoped>
.storytype-story-document {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  font-family: var(--storytype-uc-font);
  color: var(--storytype-uc-text);
}

.storytype-story-document__sheet {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 794px;
  padding: 48px 56px 28px;
  background: var(--storytype-uc-surface);
  border: 1px solid var(--storytype-uc-line);
  box-shadow: 0 2px 10px rgb(23 21 31 / 10%);
}

.storytype-story-document__chapter {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.storytype-story-document__kicker {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--storytype-uc-muted);
}

.storytype-story-document__title {
  margin: 0;
  font-size: 24px;
}

.storytype-story-document__lead {
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-muted);
}

.storytype-story-document__definitions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.storytype-story-document__definition {
  font-size: 16px;
  line-height: 1.55;
}

.storytype-story-document__definition dt {
  display: inline;
}

.storytype-story-document__definition dd {
  display: inline;
  margin: 0 0 0 6px;
}

.storytype-story-document__clauses {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-story-document__clause {
  box-sizing: border-box;
  display: flex;
  gap: 14px;
  align-items: baseline;
  width: calc(100% + 24px);
  min-height: 44px;
  margin: 0 -12px;
  padding: 10px 12px;
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: transparent;
  border: 2px solid transparent;
  border-radius: 10px;
}

.storytype-story-document__clause--focused {
  background: var(--storytype-uc-background);
  border-color: var(--storytype-uc-text);
}

.storytype-story-document__clause--lit {
  background: var(--storytype-uc-primary-soft);
}

.storytype-story-document__clause--dimmed {
  color: var(--storytype-uc-muted);
}

.storytype-story-document__clause--dimmed :deep(.storytype-marked-text__mark) {
  font-weight: 400;
  color: inherit;
  background: transparent;
  border-bottom-color: transparent;
}

.storytype-story-document__clause:focus-visible {
  outline: 3px solid var(--storytype-uc-primary);
  outline-offset: 2px;
}

.storytype-story-document__number {
  flex: none;
  min-width: 76px;
  font-family: var(--storytype-uc-mono);
  font-size: 14px;
  font-weight: 700;
  color: var(--storytype-uc-muted);
}

.storytype-story-document__text {
  font-size: 16px;
  line-height: 1.6;
}

.storytype-story-document__sheet :deep(.storytype-story-document__footer) {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 14px;
  font-size: 12px;
  color: var(--storytype-uc-muted);
  border-top: 1px solid var(--storytype-uc-line);
}

.storytype-story-document__sheet :deep(.storytype-story-document__code) {
  font-family: var(--storytype-uc-mono);
}

@media print {
  .storytype-story-document {
    display: block;
  }

  .storytype-story-document__sheet {
    max-width: none;
    min-height: 100vh;
    border: 0;
    box-shadow: none;
    break-after: page;
  }

  .storytype-story-document__clause--dimmed {
    color: inherit;
  }

  .storytype-story-document__clause--lit {
    background: transparent;
  }

  .storytype-story-document__clause--focused {
    background: transparent;
    border-color: transparent;
  }
}

.storytype-story-document--bw .storytype-story-document__sheet {
  filter: grayscale(1) contrast(1.15);
}
</style>
