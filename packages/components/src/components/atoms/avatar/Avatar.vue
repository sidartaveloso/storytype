<template>
  <div class="storytype-avatar">
    <div class="flex items-center no-wrap">
      <div
        v-if="shape === 'portrait'"
        class="storytype-avatar__portrait"
        :class="{ 'storytype-avatar__portrait--grayscale': grayscale }"
        :style="portraitSize"
      >
        <slot name="default">
          <img
            v-if="imagem"
            :src="imagem"
            :alt="alt ?? titulo ?? 'avatar'"
            :title="credit"
            loading="lazy"
          />
          <span v-else class="storytype-avatar__initials" aria-hidden="true">{{ initials }}</span>
        </slot>
      </div>
      <q-avatar v-else :size="sizePx" :class="{ 'storytype-avatar--grayscale': grayscale }">
        <slot name="default">
          <img v-if="imagem" :src="imagem" :alt="alt ?? titulo ?? 'avatar'" :title="credit" />
          <span v-else class="storytype-avatar__initials" aria-hidden="true">
            {{ initials }}
          </span>
        </slot>
      </q-avatar>
      <div v-if="titulo || subtitulo" class="q-pl-md" :class="textClass">
        <h6 v-if="titulo" class="storytype-avatar__title">{{ titulo }}</h6>
        <div v-if="subtitulo" class="storytype-avatar__subtitle">{{ subtitulo }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { AvatarProps } from './Avatar.types';

const props = withDefaults(defineProps<AvatarProps>(), {
  titulo: undefined,
  subtitulo: undefined,
  imagem: undefined,
  alt: undefined,
  size: 'md',
  tema: 'dark',
  shape: 'circle',
  grayscale: false,
  credit: undefined,
});

const sizeMap: Record<AvatarProps['size'], string> = {
  sm: '32px',
  md: '48px',
  lg: '64px',
  xl: '78px',
};

const sizePx = computed(() => sizeMap[props.size] ?? sizeMap.md);

/** The 3x4 portrait: the width of the circle of each size, a third taller. */
const portraitWidth: Record<AvatarProps['size'], number> = { sm: 45, md: 60, lg: 90, xl: 120 };

const portraitSize = computed(() => {
  const width = portraitWidth[props.size] ?? portraitWidth.md;
  return { width: `${width}px`, height: `${(width * 4) / 3}px` };
});

const textClass = computed(() => (props.tema === 'light' ? 'text-white' : 'text-dark'));

const initials = computed(() => {
  const name = props.titulo?.trim();
  if (!name) return '?';
  const parts = name.split(/\s+/);
  return parts.length > 1
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
});
</script>

<style scoped>
.storytype-avatar {
  .storytype-avatar__title {
    line-height: 24px;
    margin-bottom: 6px;
    font-weight: 700;
  }
  .storytype-avatar__subtitle {
    font-weight: 300;
  }
}

.storytype-avatar__portrait {
  flex: none;
  overflow: hidden;
  border-radius: 6px;
  border: 1px solid var(--storytype-avatar-portrait-border, #dcd8cf);
  background: var(--storytype-avatar-portrait-bg, #ffffff);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .storytype-avatar__initials {
    display: grid;
    place-items: center;
    height: 100%;
    font-size: 28px;
    font-weight: 700;
    color: var(--storytype-avatar-portrait-color, #5d5967);
  }
}

.storytype-avatar__portrait--grayscale img,
.storytype-avatar--grayscale img {
  filter: grayscale(1);
}
</style>
