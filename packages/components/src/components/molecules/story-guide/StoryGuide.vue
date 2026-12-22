<template>
  <div class="storytype-story-guide" :data-story="story.id">
    <p v-if="simpleReading && story.plainWords" class="storytype-story-guide__plain">
      {{ story.plainWords }}
    </p>

    <ul class="storytype-story-guide__marks">
      <li class="storytype-story-guide__mark storytype-story-guide__mark--actor">
        <span>{{ texts.marks.actor }}</span> <strong>{{ story.actor }}</strong>
      </li>
      <li
        v-if="useCaseTitle"
        class="storytype-story-guide__mark storytype-story-guide__mark--surface"
      >
        <strong>{{ useCaseTitle }}</strong>
      </li>
      <li
        v-if="data.document"
        class="storytype-story-guide__mark storytype-story-guide__mark--system"
      >
        <span>{{ texts.marks.system }}</span> <strong>{{ data.document.system }}</strong>
      </li>
    </ul>

    <slot name="scene" :story="story">
      <img
        v-if="story.scene"
        class="storytype-story-guide__scene"
        :src="story.scene.src"
        :alt="story.scene.alt"
      />
      <p v-else class="storytype-story-guide__scene storytype-story-guide__scene--empty">
        {{ texts.noScene }}
      </p>
    </slot>

    <section>
      <h3 class="storytype-story-guide__heading storytype-uc-heading">{{ texts.whereItIs }}</h3>
      <p class="storytype-story-guide__text">
        {{ texts.stationOf(story.station + 1, data.stations.length, stationLabel) }}
      </p>
    </section>

    <section v-if="story.surfaces.length > 0">
      <h3 class="storytype-story-guide__heading storytype-uc-heading">{{ texts.reachesBy }}</h3>
      <ul class="storytype-story-guide__surfaces">
        <li
          v-for="surface in story.surfaces"
          :key="surface.id ?? surface.label"
          class="storytype-story-guide__surface"
          :class="`storytype-story-guide__surface--${surface.status}`"
          :title="surface.reason"
        >
          <strong>{{ surface.label }}</strong>
          <span>{{ surfaceStageOf(data, surface, texts.notStarted) }}</span>
        </li>
      </ul>
    </section>

    <section class="storytype-story-guide__missing">
      <h3 class="storytype-story-guide__heading storytype-uc-heading">
        {{ texts.whatIsMissing }}
      </h3>
      <p class="storytype-story-guide__text">{{ story.nextStep }}</p>
    </section>

    <section>
      <h3 class="storytype-story-guide__heading storytype-uc-heading">{{ texts.tasks }}</h3>
      <p v-if="story.tasks.length === 0" class="storytype-story-guide__note">
        {{ texts.noTask }}
      </p>
      <ul v-else class="storytype-story-guide__tasks">
        <li
          v-for="task in story.tasks"
          :key="task.id"
          class="storytype-story-guide__task"
          :data-task="task.id"
        >
          <span class="storytype-story-guide__task-top">
            <span class="storytype-story-guide__task-id">{{ task.id }}</span>
            <span
              class="storytype-story-guide__task-status"
              :class="{ 'storytype-story-guide__task-status--open': task.open }"
              :title="task.status"
              >{{ task.open ? texts.taskOpen : texts.taskClosed }}</span
            >
          </span>
          <span v-if="task.title">{{ task.title }}</span>
          <span v-if="task.priority" class="storytype-story-guide__note">{{ task.priority }}</span>
        </li>
      </ul>
    </section>

    <section v-if="characters.length > 0">
      <h3 class="storytype-story-guide__heading storytype-uc-heading">{{ texts.cast }}</h3>
      <ul class="storytype-story-guide__cast">
        <li
          v-for="character in characters"
          :key="character.id"
          class="storytype-story-guide__character"
          :title="character.role"
        >
          <img
            v-if="character.image"
            class="storytype-story-guide__avatar"
            :src="character.image"
            alt=""
          />
          <span v-else class="storytype-story-guide__avatar" aria-hidden="true"
            >{{ character.name.slice(0, 1) }}</span
          >
          {{ character.name }}
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed } from 'vue';
import {
  castImageOf,
  surfaceStageOf,
  useCaseReaderLabels,
} from '../../../utils/use-case-reader/use-case-reader';
import type { StoryGuideProps } from './StoryGuide.types';

const props = withDefaults(defineProps<StoryGuideProps>(), {
  simpleReading: false,
  labels: undefined,
});

const texts = computed(() => useCaseReaderLabels(props.labels));
const stationLabel = computed(() => props.data.stations[props.story.station]?.label ?? '');
const useCaseTitle = computed(
  () =>
    props.data.useCases.find(
      useCase => useCase.scenario === props.story.scenario && useCase.id === props.story.useCase
    )?.title
);

/** The characters of the story, with the avatar and the part the cast gives them. */
const characters = computed(() =>
  (props.story.characters ?? []).map(character => {
    const member = props.data.cast?.members.find(item => item.id === character.id);
    return {
      id: character.id,
      name: character.name,
      role: member?.role,
      image: member ? castImageOf(member, 'avatar') : undefined,
    };
  })
);
</script>

<style scoped>
.storytype-story-guide {
  display: flex;
  flex-direction: column;
  gap: 16px;
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.45;
  color: var(--storytype-uc-text);
}

.storytype-story-guide section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.storytype-story-guide__plain {
  margin: 0;
  padding: 12px;
  font-size: 17px;
  background: var(--storytype-uc-done-soft);
  border-radius: 12px;
}

.storytype-story-guide__marks,
.storytype-story-guide__surfaces,
.storytype-story-guide__tasks,
.storytype-story-guide__cast {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-story-guide__surfaces,
.storytype-story-guide__tasks {
  flex-direction: column;
}

.storytype-story-guide__mark {
  padding: 3px 9px;
  font-size: 13px;
  border-radius: 999px;
}

.storytype-story-guide__mark--actor {
  background: var(--storytype-uc-done-soft);
}

.storytype-story-guide__mark--surface {
  background: var(--storytype-uc-primary-soft);
}

.storytype-story-guide__mark--system {
  background: var(--storytype-uc-ongoing-soft);
}

.storytype-story-guide__scene {
  box-sizing: border-box;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin: 0;
  object-fit: cover;
  border-radius: 12px;
}

.storytype-story-guide__scene--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: var(--storytype-uc-muted);
  background: var(--storytype-uc-soft);
  border: 1px dashed var(--storytype-uc-muted);
}

.storytype-story-guide__heading {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--storytype-uc-muted);
}

.storytype-story-guide__text {
  margin: 0;
}

.storytype-story-guide__note {
  margin: 0;
  font-size: 14px;
  color: var(--storytype-uc-muted);
}

.storytype-story-guide__surface {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  background: var(--storytype-uc-soft);
  border-radius: 10px;
}

.storytype-story-guide__surface span {
  font-size: 13px;
  color: var(--storytype-uc-muted);
}

.storytype-story-guide__surface--ready {
  background: var(--storytype-uc-done-soft);
}

.storytype-story-guide__surface--ready span {
  color: var(--storytype-uc-text);
}

.storytype-story-guide__missing {
  padding: 12px;
  background: var(--storytype-uc-background);
  border-radius: 12px;
}

.storytype-story-guide__task {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 10px;
  font-size: 14px;
  border: 1px solid var(--storytype-uc-line);
  border-radius: 10px;
}

.storytype-story-guide__task-top {
  display: flex;
  gap: 8px;
  justify-content: space-between;
  font-size: 13px;
}

.storytype-story-guide__task-id {
  font-family: var(--storytype-uc-mono);
  font-weight: 700;
}

.storytype-story-guide__task-status {
  font-weight: 600;
  color: var(--storytype-uc-done);
}

.storytype-story-guide__task-status--open {
  color: var(--storytype-uc-ongoing);
}

.storytype-story-guide__character {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 3px 10px 3px 3px;
  font-size: 14px;
  border: 1px solid var(--storytype-uc-line);
  border-radius: 999px;
}

.storytype-story-guide__avatar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  object-fit: cover;
  font-size: 13px;
  font-weight: 700;
  color: var(--storytype-uc-muted);
  background: var(--storytype-uc-soft);
  border-radius: 50%;
}
</style>
