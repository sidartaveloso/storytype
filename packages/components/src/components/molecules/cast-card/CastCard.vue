<template>
  <li
    class="storytype-cast-card"
    :class="{ 'storytype-cast-card--lit': lit }"
    :tabindex="focusable"
    :data-stories="storyIds.join(' ')"
    :aria-label="text.castMember(member.name, member.stories.length, totalStories)"
    @mouseenter="emit('enter', member)"
    @focus="emit('enter', member)"
    @mouseleave="emit('leave', member)"
    @blur="emit('leave', member)"
  >
    <Avatar
      class="storytype-cast-card__portrait"
      :class="{ 'storytype-cast-card__portrait--empty': !member.portrait }"
      shape="portrait"
      size="lg"
      grayscale
      :imagem="member.portrait?.src"
      :alt="text.portraitOf(member.name)"
      :credit="credit"
    >
      <template v-if="!member.portrait" #default>
        <span class="storytype-cast-card__initials" aria-hidden="true">{{ initials }}</span>
      </template>
    </Avatar>
    <div class="storytype-cast-card__about">
      <h3 class="storytype-cast-card__name storytype-uc-heading">
        {{ member.name }}
        <template v-if="member.realPerson">
          <small>{{ ` ${text.castRealPerson}` }}</small></template
        >
      </h3>
      <p>{{ member.role }}</p>
      <p class="storytype-cast-card__why">{{ member.why }}</p>
      <slot name="appearance" :member="member" />
      <p class="storytype-cast-card__small">
        <span class="storytype-cast-card__stories"
          ><button
            type="button"
            class="storytype-cast-card__count"
            aria-haspopup="true"
            :aria-describedby="balloonId"
            :data-first="storyIds[0] ?? ''"
            @click.prevent="goFirst"
          >
            {{ text.stories(member.stories.length) }}
          </button><span :id="balloonId" class="storytype-cast-card__balloon" role="tooltip"
            ><strong>{{ text.castStoriesOf(member.name) }}</strong
            ><a v-for="id in storyIds" :key="id" :href="`#${id}`" @click.prevent="emit('go', id)"
              ><b>{{ id }}</b> {{ storyTitles[id] ?? '' }}</a
            ></span
          ></span
        >{{ ' ' }}
        <small>{{ fromCode > 0 ? text.castFromCode(fromCode) : text.castOnlyCast }}</small>
      </p>
      <p
        class="storytype-cast-card__small"
        :class="member.tests === 0 ? 'storytype-cast-card__no-test' : 'storytype-cast-card__why'"
      >
        {{ member.tests === 0 ? text.castNoTest : text.castTests(member.tests) }}
      </p>
    </div>
  </li>
</template>

<script setup lang="ts">
import '../../../utils/use-case-view/use-case-theme.css';
import { computed, useId } from 'vue';
import { useCaseLabels } from '../../../utils/use-case-view/use-case-view';
import Avatar from '../../atoms/avatar/Avatar.vue';
import type { CastCardEmits, CastCardProps } from './CastCard.types';

const props = withDefaults(defineProps<CastCardProps>(), {
  lit: false,
  labels: undefined,
});

const emit = defineEmits<CastCardEmits>();

/** Focusing the card lights up its stories, for keyboard users too. */
const focusable = 0;

const text = computed(() => useCaseLabels(props.labels));

const balloonId = `storytype-cast-card-balloon-${useId()}`;

const storyIds = computed(() => props.member.stories.map(item => item.story));

const fromCode = computed(
  () => props.member.stories.filter(item => item.origins.includes('code')).length
);

/** `title, by author, license`, on hover of the portrait. */
const credit = computed(() => {
  const portrait = props.member.portrait;
  if (!portrait) return undefined;
  return [portrait.title, portrait.author && text.value.by(portrait.author), portrait.license]
    .filter(Boolean)
    .join(', ');
});

/** The first letter of the first two words longer than two letters. */
const initials = computed(() =>
  props.member.name
    .split(/\s+/)
    .filter(part => part.length > 2)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
);

const goFirst = () => {
  const first = storyIds.value[0];
  if (first) emit('go', first);
};
</script>

<style scoped>
.storytype-cast-card {
  box-sizing: border-box;
  background: var(--storytype-uc-soft);
  border: 1px solid var(--storytype-uc-line);
  border-radius: 12px;
  padding: 10px 12px;
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 12px;
  align-items: start;
  cursor: default;
  font-family: var(--storytype-uc-font);
  font-size: 15px;
  line-height: 1.5;
  color: var(--storytype-uc-text);
  --storytype-avatar-portrait-border: var(--storytype-uc-line);
  --storytype-avatar-portrait-bg: #fff;
  --storytype-avatar-portrait-color: var(--storytype-uc-muted);
}

.storytype-cast-card:hover,
.storytype-cast-card:focus-within {
  position: relative;
  z-index: 30;
}

.storytype-cast-card:hover,
.storytype-cast-card:focus-visible,
.storytype-cast-card--lit {
  border-color: var(--storytype-uc-primary);
  background: var(--storytype-uc-primary-soft);
  outline: none;
}

.storytype-cast-card__portrait--empty {
  --storytype-avatar-portrait-bg: var(--storytype-uc-surface);
}

.storytype-cast-card__initials {
  display: grid;
  place-items: center;
  height: 100%;
  font-size: 28px;
  font-weight: 700;
  color: var(--storytype-uc-muted);
}

.storytype-cast-card__about {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.storytype-cast-card p,
.storytype-cast-card h3 {
  margin: 0;
}

.storytype-cast-card__name {
  font-size: 15px;
}

.storytype-cast-card small {
  color: var(--storytype-uc-muted);
}

.storytype-cast-card__why {
  color: var(--storytype-uc-muted);
  font-size: 13px;
}

.storytype-cast-card__small {
  font-size: 13px;
}

.storytype-cast-card__no-test {
  color: var(--storytype-uc-alert);
  font-weight: 600;
}

.storytype-cast-card__stories {
  position: relative;
}

.storytype-cast-card__count {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
  font-weight: 700;
  color: var(--storytype-uc-primary);
}

.storytype-cast-card__count:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-cast-card__balloon {
  display: none;
  position: absolute;
  z-index: 20;
  left: 0;
  top: 100%;
  margin-top: 6px;
  min-width: 280px;
  max-width: 360px;
  max-height: 440px;
  overflow: auto;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--storytype-uc-line);
  background: var(--storytype-uc-surface);
  color: var(--storytype-uc-text);
  font-weight: 400;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  text-decoration: none;
}

.storytype-cast-card__balloon::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -8px;
  height: 8px;
}

.storytype-cast-card__stories:hover .storytype-cast-card__balloon,
.storytype-cast-card__stories:focus-within .storytype-cast-card__balloon {
  display: grid;
  gap: 4px;
}

.storytype-cast-card__balloon strong {
  margin-bottom: 2px;
}

.storytype-cast-card__balloon a {
  color: var(--storytype-uc-text);
  text-decoration: none;
  padding: 2px 4px;
  border-radius: 4px;
}

.storytype-cast-card__balloon a:hover,
.storytype-cast-card__balloon a:focus-visible {
  background: var(--storytype-uc-primary-soft);
}

.storytype-cast-card__balloon a:focus-visible {
  outline: 3px solid var(--storytype-uc-alert);
  outline-offset: 2px;
}

.storytype-cast-card__balloon a b {
  color: var(--storytype-uc-primary);
  margin-right: 4px;
}
</style>
