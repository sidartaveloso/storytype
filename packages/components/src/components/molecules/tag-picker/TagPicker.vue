<template>
  <div class="storytype-tag-picker" @focusout="onFocusOut">
    <input
      ref="fieldRef"
      v-model="typed"
      class="storytype-tag-picker__field"
      type="search"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="visible.length > 0"
      v-bind="NO_AUTOFILL_ATTRIBUTES"
      autocapitalize="off"
      spellcheck="false"
      :aria-label="text.field"
      :aria-controls="visible.length > 0 ? listId : undefined"
      :aria-activedescendant="active === undefined ? undefined : optionId(active.id)"
      :aria-describedby="warning ? warningId : undefined"
      :placeholder="text.placeholder"
      @keydown="onKeydown"
    />
    <p v-if="warning" :id="warningId" class="storytype-tag-picker__warning">{{ warning }}</p>
    <div
      v-if="visible.length > 0"
      :id="listId"
      class="storytype-tag-picker__list"
      role="listbox"
      :aria-label="text.field"
    >
      <div
        v-for="group in groups"
        :key="group.title"
        class="storytype-tag-picker__group"
        :role="group.title === '' ? 'presentation' : 'group'"
        :aria-label="group.title === '' ? undefined : group.title"
      >
        <div v-if="group.title !== ''" class="storytype-tag-picker__title" aria-hidden="true">
          {{ group.title }}
        </div>
        <!-- biome-ignore lint/a11y/useFocusableInteractive: the focus stays in the field, which points at the option by aria-activedescendant (the combobox pattern of the ARIA guide). -->
        <div
          v-for="option in group.options"
          :id="optionId(option.id)"
          :key="option.id"
          class="storytype-tag-picker__option"
          :class="{ 'storytype-tag-picker__option--active': option.id === active?.id }"
          role="option"
          :aria-selected="option.id === active?.id"
          @mousedown.prevent="choose(option.id)"
        >
          <span class="storytype-tag-picker__label">{{ option.label }}</span>
          <span v-if="option.description" class="storytype-tag-picker__description">
            {{ option.description }}
          </span>
        </div>
      </div>
    </div>
    <p v-else class="storytype-tag-picker__empty">{{ text.empty }}</p>
    <p class="storytype-tag-picker__keys" aria-hidden="true">
      <kbd>↑</kbd><kbd>↓</kbd> {{ text.choose }} <kbd>Tab</kbd> {{ text.or }} <kbd>Enter</kbd>
      {{ text.use }} <kbd>Esc</kbd> {{ text.close }}
    </p>
    <p class="storytype-tag-picker__count" role="status">{{ text.count(visible.length) }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, useTemplateRef, watch } from 'vue';
import { NO_AUTOFILL_ATTRIBUTES } from '../../../utils/autofill';
import { filterTagOptions } from './filter-tag-options';
import type {
  TagPickerEmits,
  TagPickerExposed,
  TagPickerLabels,
  TagPickerOption,
  TagPickerProps,
} from './TagPicker.types';
import { TAG_PICKER_LABELS } from './TagPicker.types';

const props = withDefaults(defineProps<TagPickerProps>(), {
  highlighted: null,
  warning: null,
  autofocus: true,
  labels: undefined,
});

const emit = defineEmits<TagPickerEmits>();

const text = computed((): TagPickerLabels => ({ ...TAG_PICKER_LABELS, ...props.labels }));

const id = useId();
const listId = `${id}-list`;
const warningId = `${id}-warning`;
const optionId = (option: string): string => `${id}-option-${option.replace(/[^\w-]/g, '-')}`;

const fieldRef = useTemplateRef<HTMLInputElement>('fieldRef');
const typed = ref('');
const activeId = ref<string | null>(props.highlighted);
/** After choosing or closing, the focus going away does not close again. */
let settled = false;

const visible = computed(() => filterTagOptions(props.options, typed.value));

const groups = computed(() => {
  const byTitle = new Map<string, TagPickerOption[]>();
  // The options with no group come first, whatever the order they were given in.
  if (visible.value.some(option => (option.group ?? '') === '')) byTitle.set('', []);
  for (const option of visible.value) {
    const title = option.group ?? '';
    byTitle.set(title, [...(byTitle.get(title) ?? []), option]);
  }
  return [...byTitle].map(([title, options]) => ({ title, options }));
});

/** The arrows walk in the order of the screen: group by group. */
const inScreenOrder = computed(() => groups.value.flatMap(group => group.options));

const active = computed<TagPickerOption | undefined>(
  () => inScreenOrder.value.find(option => option.id === activeId.value) ?? inScreenOrder.value[0]
);

function highlight(option: TagPickerOption | undefined) {
  activeId.value = option?.id ?? null;
}

watch(typed, () => highlight(inScreenOrder.value[0]));

watch(
  () => props.warning,
  () => {
    settled = false;
  }
);

function walk(steps: number) {
  const order = inScreenOrder.value;
  if (order.length === 0) return;
  const at = active.value === undefined ? -1 : order.indexOf(active.value);
  highlight(order[(at + steps + order.length) % order.length]);
  void nextTick(() => {
    if (active.value === undefined) return;
    document.getElementById(optionId(active.value.id))?.scrollIntoView?.({ block: 'nearest' });
  });
}

function choose(option: string) {
  settled = true;
  emit('choose', option);
}

function close() {
  if (settled) return;
  settled = true;
  emit('close');
}

function onKeydown(event: KeyboardEvent) {
  const order = inScreenOrder.value;
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      walk(1);
      return;
    case 'ArrowUp':
      event.preventDefault();
      walk(-1);
      return;
    case 'Home':
      // With something typed, Home and End belong to the text of the field.
      if (typed.value !== '') return;
      event.preventDefault();
      highlight(order[0]);
      return;
    case 'End':
      if (typed.value !== '') return;
      event.preventDefault();
      highlight(order[order.length - 1]);
      return;
    case 'Enter':
    case 'Tab':
      event.preventDefault();
      if (event.shiftKey) close();
      else if (active.value !== undefined) choose(active.value.id);
      return;
    case 'Escape':
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
  }
}

function onFocusOut(event: FocusEvent) {
  const to = event.relatedTarget;
  if (
    to instanceof Node &&
    event.currentTarget instanceof Node &&
    event.currentTarget.contains(to)
  ) {
    return;
  }
  close();
}

function focus() {
  fieldRef.value?.focus({ preventScroll: true });
}

onMounted(() => {
  if (props.autofocus) focus();
});

defineExpose<TagPickerExposed>({ focus });
</script>

<style scoped>
.storytype-tag-picker {
  --_border: var(--storytype-tag-picker-border, #c3c9d6);
  --_surface: var(--storytype-tag-picker-surface, #ffffff);
  --_soft: var(--storytype-tag-picker-surface-soft, #f4f6fa);
  --_text: var(--storytype-tag-picker-text, #1c2333);
  --_muted: var(--storytype-tag-picker-text-muted, #56607a);
  --_accent: var(--storytype-tag-picker-accent, #2c3f91);
  --_on-accent: var(--storytype-tag-picker-on-accent, #ffffff);
  --_warning: var(--storytype-tag-picker-warning, #a51414);
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: var(--storytype-tag-picker-width, 320px);
  max-width: calc(100vw - 32px);
  border: 1px solid var(--_border);
  border-radius: var(--storytype-tag-picker-radius, 8px);
  background: var(--_surface);
  box-shadow: var(--storytype-tag-picker-shadow, 0 8px 24px rgba(15, 35, 55, 0.18));
  color: var(--_text);
  font-family: var(--storytype-tag-picker-font, system-ui, -apple-system, 'Segoe UI', sans-serif);
  font-size: 14px;
  line-height: 1.4;
  overflow: hidden;
}

.storytype-tag-picker__field {
  box-sizing: border-box;
  margin: 8px 8px 6px;
  padding: 7px 10px;
  border: 1px solid var(--_border);
  border-radius: 6px;
  background: var(--_surface);
  color: var(--_text);
  font: inherit;
  font-size: 15px;
  /* It is a search field, which password managers skip; the look is of a text field. */
  appearance: none;
}

.storytype-tag-picker__field::-webkit-search-cancel-button,
.storytype-tag-picker__field::-webkit-search-decoration {
  appearance: none;
}

.storytype-tag-picker__field::placeholder {
  color: var(--_muted);
  opacity: 1;
}

.storytype-tag-picker__field:focus-visible {
  outline: 2px solid var(--_accent);
  outline-offset: 1px;
}

.storytype-tag-picker__warning {
  margin: 0 10px 6px;
  color: var(--_warning);
  font-size: 13px;
  font-weight: 500;
}

.storytype-tag-picker__list {
  /* In a low window, or with a high zoom, the list shrinks so the box fits beside the line. */
  max-height: min(264px, 36vh);
  overflow-y: auto;
  padding: 0 4px 4px;
}

.storytype-tag-picker__title {
  padding: 6px 8px 2px;
  color: var(--_muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.storytype-tag-picker__option {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 8px;
  border-radius: 4px;
  cursor: pointer;
}

.storytype-tag-picker__option--active {
  background: var(--_accent);
  color: var(--_on-accent);
}

.storytype-tag-picker__label {
  font-weight: 500;
}

.storytype-tag-picker__description {
  overflow: hidden;
  color: var(--_muted);
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.storytype-tag-picker__option--active .storytype-tag-picker__description {
  color: var(--_on-accent);
}

.storytype-tag-picker__empty {
  margin: 0;
  padding: 10px 12px;
  color: var(--_muted);
}

.storytype-tag-picker__keys {
  margin: 0;
  padding: 6px 10px;
  border-top: 1px solid var(--_border);
  background: var(--_soft);
  color: var(--_muted);
  font-size: 11px;
}

.storytype-tag-picker__keys kbd {
  display: inline-block;
  margin: 0 2px 0 6px;
  padding: 0 4px;
  border: 1px solid var(--_border);
  border-radius: 3px;
  background: var(--_surface);
  color: var(--_text);
  font-family: inherit;
  font-size: 11px;
}

.storytype-tag-picker__keys kbd:first-child {
  margin-left: 0;
}

.storytype-tag-picker__count {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (forced-colors: active) {
  .storytype-tag-picker__option--active {
    outline: 2px solid Highlight;
    outline-offset: -2px;
  }
}
</style>
