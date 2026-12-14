<template>
  <div class="storytype-intent-text-editor">
    <TaggedTextEditor
      ref="editorRef"
      :text="view.text"
      :ranges="view.ranges"
      :tag-styles="styles"
      :tag-options="options"
      :sections="view.sections"
      :gutter="gutter"
      :gutter-reveal="gutterReveal"
      :shortcuts="shortcuts"
      :hints="hints"
      :readonly="readonly"
      :lang="lang"
      :spellcheck="spellcheck"
      :labels="text.editor"
      @edit="edit => attempt({ event: 'edit', edit })"
      @tag="choice => attempt({ event: 'tag', choice })"
      @accept="range => attempt({ event: 'accept', range })"
      @dismiss="range => attempt({ event: 'dismiss', range })"
      @undo="attempt({ event: 'undo' })"
      @redo="attempt({ event: 'redo' })"
      @select="onSelect"
      @announce="spoken => emit('announce', spoken)"
    />
    <section
      v-if="refusal !== null || view.absentParts.length > 0"
      class="storytype-intent-text-editor__notices"
      :aria-label="text.notices"
    >
      <div
        v-if="refusal !== null"
        class="storytype-intent-text-editor__refusal"
        role="alert"
        data-notice="refusal"
      >
        <span class="storytype-intent-text-editor__sign" aria-hidden="true">!</span>
        <span class="storytype-intent-text-editor__message">{{ refusalMessage }}</span>
        <button
          type="button"
          class="storytype-intent-text-editor__close"
          data-action="close-refusal"
          @click="closeRefusal"
        >
          {{ text.closeRefusal }}
        </button>
      </div>
      <div
        v-if="view.absentParts.length > 0"
        class="storytype-intent-text-editor__absent"
        data-notice="absent-parts"
      >
        <p :id="absentId" class="storytype-intent-text-editor__title">{{ text.absentParts }}</p>
        <ul class="storytype-intent-text-editor__list" :aria-labelledby="absentId">
          <li v-for="absent in view.absentParts" :key="`${absent.part.tipo}/${absent.part.id}`">
            <span class="storytype-intent-text-editor__sign" aria-hidden="true"
              >{{ CONFERENCE_SYMBOLS.nao_cumprida }}</span
            >
            {{ absent.description }}
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  TaggedTextEditor,
  type TaggedTextEditorExposed,
  type TextSpan,
} from '@storytype/components';
import { computed, ref, useId, useTemplateRef, watch } from 'vue';
import {
  INTENT_TEXT_EDITOR_LABELS,
  type IntentTextEditorLabels,
} from '../../../utils/intent-labels';
import {
  applyAttempt,
  attemptOf,
  CONFERENCE_SYMBOLS,
  defaultTagFor,
  type EditorEvent,
  refusalText,
  removeTagOption,
  type SessionRefusal,
  sessionView,
  tagOffers,
  tagStylesOf,
  uncoveredTypes,
} from '../../../utils/session-translation';
import type {
  IntentTextEditorEmits,
  IntentTextEditorExposed,
  IntentTextEditorProps,
} from './IntentTextEditor.types';

const props = withDefaults(defineProps<IntentTextEditorProps>(), {
  tagFor: undefined,
  gutter: 'paragraphs',
  gutterReveal: 'auto',
  shortcuts: undefined,
  hints: true,
  readonly: false,
  lang: undefined,
  spellcheck: true,
  labels: undefined,
});

const emit = defineEmits<IntentTextEditorEmits>();

const text = computed(
  (): IntentTextEditorLabels => ({ ...INTENT_TEXT_EDITOR_LABELS, ...props.labels })
);

const absentId = `${useId()}-absent`;
const editorRef = useTemplateRef<TaggedTextEditorExposed>('editorRef');

// ─── From the session to the editor underneath ───────────────────────────────

const view = computed(() => sessionView(props.session, text.value));
const registry = computed(() => props.session.modelo.tipos);
const styles = computed(() => tagStylesOf(registry.value, props.tagStyles));
const offers = computed(() => tagOffers(registry.value, text.value));

const selection = ref<TextSpan>({ start: 0, end: 0 });

/** The cursor is in a marked tag, or the selection is exactly one: the same reading the editor makes. */
const onMarkedTag = computed(() => {
  const { start, end } = selection.value;
  return props.session.estado.tags.some(({ faixa }) =>
    start === end
      ? end >= faixa.inicio && end <= faixa.fim
      : start === faixa.inicio && end === faixa.fim
  );
});

/** The tag box: the types of the registry and, on a marked tag, the option that takes it away. */
const options = computed(() => [
  ...offers.value.map(offer => offer.option),
  ...(onMarkedTag.value ? [removeTagOption(text.value)] : []),
]);

function onSelect(span: TextSpan) {
  selection.value = span;
  emit('select', span);
}

// ─── The drawing has to cover the registry ───────────────────────────────────

watch(
  () => uncoveredTypes(registry.value, props.tagStyles),
  (types, before) => {
    if (types.length === 0 || types.join('\n') === before?.join('\n')) return;
    emit('uncovered', types);
    if (import.meta.env.DEV) {
      console.warn(
        `[IntentTextEditor] tagStyles does not draw every type of the model. Missing: ${types.join(', ')}.`
      );
    }
  },
  { immediate: true }
);

// ─── From the editor underneath to the session ───────────────────────────────

const refusal = ref<SessionRefusal | null>(null);
const refusalMessage = computed(() =>
  refusal.value === null ? '' : refusalText(refusal.value, text.value)
);

function attempt(event: EditorEvent) {
  if (props.readonly) return;
  const tried = attemptOf(props.session, event, {
    offers: offers.value,
    tagFor: props.tagFor ?? defaultTagFor,
  });
  if (tried === null) return;
  const result = applyAttempt(props.session, tried);
  if (result.resultado === 'feito') {
    refusal.value = null;
    emit('update:session', result.sessao);
    return;
  }
  refusal.value = { attempt: tried, failure: result.falha };
  emit('refusal', refusal.value);
}

function closeRefusal() {
  refusal.value = null;
}

defineExpose<IntentTextEditorExposed>({
  focus: () => editorRef.value?.focus(),
  goTo: (start, end) => editorRef.value?.goTo(start, end),
  openPicker: () => editorRef.value?.openPicker(),
  closeRefusal,
});
</script>

<style scoped>
.storytype-intent-text-editor {
  display: flex;
  flex-direction: column;
  gap: var(--storytype-intent-text-editor-gap, 12px);
}

.storytype-intent-text-editor__notices {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: var(--storytype-intent-text-editor-notice-size, 0.875rem);
  line-height: 1.45;
}

/* Never colour alone: each notice is a box with a border and opens with a sign. */
.storytype-intent-text-editor__refusal,
.storytype-intent-text-editor__absent {
  padding: 8px 12px;
  border: 1px solid;
  border-radius: var(--storytype-intent-text-editor-notice-radius, 6px);
}

.storytype-intent-text-editor__refusal {
  display: flex;
  align-items: baseline;
  gap: 8px;
  border-color: var(--storytype-intent-text-editor-refusal-border, #b3261e);
  background: var(--storytype-intent-text-editor-refusal, #fdeceb);
  color: var(--storytype-intent-text-editor-refusal-text, #6f1611);
}

.storytype-intent-text-editor__message {
  flex: 1;
}

.storytype-intent-text-editor__absent {
  border-color: var(--storytype-intent-text-editor-absent-border, #8a6100);
  background: var(--storytype-intent-text-editor-absent, #fff6dd);
  color: var(--storytype-intent-text-editor-absent-text, #4d3600);
}

.storytype-intent-text-editor__title {
  margin: 0 0 4px;
  font-weight: 600;
}

.storytype-intent-text-editor__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.storytype-intent-text-editor__sign {
  font-weight: 700;
}

.storytype-intent-text-editor__close {
  padding: 2px 10px;
  border: 1px solid currentColor;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.storytype-intent-text-editor__close:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.storytype-intent-text-editor__close:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
</style>
