<template>
  <!-- biome-ignore lint/a11y/useSemanticElements: a fieldset brings its own box and legend; this is a row of buttons with a name. -->
  <div v-if="hasAnyAction" class="storytype-image-edit-bar" role="group" :aria-label="text.group">
    <div
      v-if="confirming"
      class="storytype-image-edit-bar__confirmation"
      role="alertdialog"
      :aria-labelledby="titleId"
      :aria-describedby="detailId"
      @keydown.esc.stop="cancelRemoval"
    >
      <div class="storytype-image-edit-bar__confirmation-texts">
        <strong :id="titleId">{{ text.confirmRemovalTitle }}</strong>
        <span :id="detailId">{{ text.confirmRemovalDetail }}</span>
      </div>
      <button
        ref="cancelRef"
        type="button"
        class="storytype-image-edit-bar__button"
        @click="cancelRemoval"
      >
        {{ text.cancel }}
      </button>
      <button
        type="button"
        class="storytype-image-edit-bar__button storytype-image-edit-bar__button--danger"
        @click="confirmRemoval"
      >
        {{ text.confirm }}
      </button>
    </div>

    <template v-else>
      <template v-if="allowed.upload">
        <input
          ref="inputRef"
          class="storytype-image-edit-bar__input"
          type="file"
          tabindex="-1"
          aria-hidden="true"
          :accept="accept"
          :multiple="multiple"
          @change="onChosen"
        />
        <button
          type="button"
          class="storytype-image-edit-bar__button storytype-image-edit-bar__button--primary"
          data-icon="⇪"
          @click="openPicker"
        >
          {{ uploadLabel }}
        </button>
      </template>
      <button
        v-if="allowed.chooseExisting"
        type="button"
        class="storytype-image-edit-bar__button"
        data-icon="▤"
        @click="emit('choose-existing')"
      >
        {{ text.chooseExisting }}
      </button>
      <span v-if="allowed.upload" class="storytype-image-edit-bar__hint">{{ text.hint }}</span>

      <span class="storytype-image-edit-bar__end">
        <template v-if="hasImage && allowed.reorder">
          <button
            v-if="canMoveBefore"
            type="button"
            class="storytype-image-edit-bar__button storytype-image-edit-bar__button--icon"
            :aria-label="text.moveBefore"
            :title="text.moveBefore"
            @click="emit('move', -1)"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            v-if="canMoveAfter"
            type="button"
            class="storytype-image-edit-bar__button storytype-image-edit-bar__button--icon"
            :aria-label="text.moveAfter"
            :title="text.moveAfter"
            @click="emit('move', 1)"
          >
            <span aria-hidden="true">→</span>
          </button>
        </template>
        <button
          v-if="hasImage && allowed.remove"
          type="button"
          class="storytype-image-edit-bar__button storytype-image-edit-bar__button--danger"
          data-icon="✕"
          @click="askRemoval"
        >
          {{ text.remove }}
        </button>
      </span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue';
import type {
  ImageEditBarEmits,
  ImageEditBarLabels,
  ImageEditBarProps,
} from './ImageEditBar.types';
import { filterAcceptedFiles, IMAGE_EDIT_LABELS, mergeEditPermissions } from './ImageEditBar.types';

const props = withDefaults(defineProps<ImageEditBarProps>(), {
  multiple: true,
  hasImage: false,
  permissions: undefined,
  accept: 'image/*',
  canMoveBefore: false,
  canMoveAfter: false,
  labels: undefined,
});

const emit = defineEmits<ImageEditBarEmits>();

const text = computed((): ImageEditBarLabels => ({ ...IMAGE_EDIT_LABELS, ...props.labels }));
const allowed = computed(() => mergeEditPermissions(props.permissions));

const uploadLabel = computed(() =>
  !props.multiple && props.hasImage ? text.value.replace : text.value.upload
);

const hasAnyAction = computed(
  () =>
    allowed.value.upload ||
    allowed.value.chooseExisting ||
    (props.hasImage && allowed.value.remove) ||
    (props.hasImage && allowed.value.reorder && (props.canMoveBefore || props.canMoveAfter))
);

const inputRef = useTemplateRef<HTMLInputElement>('inputRef');

function openPicker() {
  inputRef.value?.click();
}

function onChosen(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = filterAcceptedFiles(input.files ?? [], props.accept, props.multiple);
  // Cleared so that choosing the SAME file again still fires `change`.
  input.value = '';
  if (files.length > 0) emit('upload-files', files, 'picker');
}

// ─── Remove: the confirmation inside the component ───────────────────────────

const confirming = ref(false);
const cancelRef = useTemplateRef<HTMLButtonElement>('cancelRef');
const id = useId();
const titleId = `${id}-title`;
const detailId = `${id}-detail`;

async function askRemoval() {
  confirming.value = true;
  await nextTick();
  // The focus goes to the safe way out: a reflex Enter removes nothing.
  cancelRef.value?.focus();
}

function cancelRemoval() {
  confirming.value = false;
}

function confirmRemoval() {
  confirming.value = false;
  emit('remove');
}
</script>

<style scoped lang="scss">
/*
 * Overridable from any ancestor or from the bar itself. Without its own value,
 * each one takes the one shared by the image viewer family.
 */
$text: var(--storytype-image-edit-bar-text, var(--storytype-image-viewer-text, #e2e8f0));
$text-muted: var(
  --storytype-image-edit-bar-text-muted,
  var(--storytype-image-viewer-text-muted, #94a3b8)
);
$border: var(
  --storytype-image-edit-bar-border,
  var(--storytype-image-viewer-border, rgba(148, 163, 184, 0.25))
);
$border-hover: var(
  --storytype-image-edit-bar-border-hover,
  var(--storytype-image-viewer-border-hover, rgba(148, 163, 184, 0.4))
);
$background: var(
  --storytype-image-edit-bar-background,
  var(--storytype-image-viewer-surface-subtle, rgba(148, 163, 184, 0.08))
);
$accent: var(--storytype-image-edit-bar-accent, var(--storytype-image-viewer-accent, #3b82f6));
$accent-text: var(
  --storytype-image-edit-bar-accent-text,
  var(--storytype-image-viewer-accent-text, #60a5fa)
);
$accent-background: var(
  --storytype-image-edit-bar-accent-background,
  var(--storytype-image-viewer-accent-background-subtle, rgba(59, 130, 246, 0.12))
);
$danger: var(--storytype-image-edit-bar-danger, var(--storytype-image-viewer-danger, #f87171));

.storytype-image-edit-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  color: $text;
  font-size: 13px;

  &__input {
    display: none;
  }

  &__button {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-block-size: 32px;
    padding: 4px 12px;
    border: 1px solid $border;
    border-radius: 6px;
    background: $background;
    color: $text;
    font: inherit;
    cursor: pointer;

    /* A glyph through CSS: it stays out of the accessible name and of the textContent of the button. */
    &[data-icon]::before {
      content: attr(data-icon) / '';
      line-height: 1;
    }

    &:hover {
      border-color: $border-hover;
    }

    &:focus-visible {
      outline: 2px solid $accent;
      outline-offset: 2px;
    }

    &--primary {
      border-color: $accent;
      background: $accent-background;
      color: $accent-text;
    }

    &--danger {
      color: $danger;
    }

    &--icon {
      justify-content: center;
      min-inline-size: 32px;
      padding: 4px 8px;
    }
  }

  /* The hint gives up room (and wraps its own line) before pushing the buttons. */
  &__hint {
    flex: 1 1 0;
    min-inline-size: 12ch;
    color: $text-muted;
  }

  /* Move and remove stay together at the far end, without wrapping between them. */
  &__end {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-inline-start: auto;
  }

  &__confirmation {
    display: flex;
    flex: 1 1 100%;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__confirmation-texts {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: 2px;

    span {
      color: $text-muted;
    }
  }
}
</style>
