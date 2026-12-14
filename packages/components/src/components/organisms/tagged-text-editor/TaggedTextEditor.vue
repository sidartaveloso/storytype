<template>
  <div
    ref="rootRef"
    class="storytype-tagged-text-editor"
    :class="{
      'storytype-tagged-text-editor--with-gutter': gutter !== 'none',
      'storytype-tagged-text-editor--on-scroll': onScroll,
      'storytype-tagged-text-editor--revealed': onScroll && revealed,
      'storytype-tagged-text-editor--markers-hidden': !showMarkers,
    }"
    :data-gutter="gutter"
    :data-gutter-reveal="onScroll ? 'on-scroll' : 'always'"
  >
    <div class="storytype-tagged-text-editor__body">
      <div ref="layersRef" class="storytype-tagged-text-editor__layers">
        <div
          v-for="block in blocks"
          :key="block.range.id"
          class="storytype-tagged-text-editor__block"
          :class="[
            `storytype-tagged-text-editor__block--${block.status}`,
            { 'storytype-tagged-text-editor__block--current': block.range.id === currentBlockId },
          ]"
          :style="block.style"
          :data-range="block.range.id"
          aria-hidden="true"
        >
          <span class="storytype-tagged-text-editor__block-chip">{{ block.label }}</span>
        </div>
        <div ref="mirrorRef" class="storytype-tagged-text-editor__mirror" aria-hidden="true">
          <template v-for="segment in segments" :key="segment.start">
            <span
              v-for="anchor in segment.anchors"
              :key="anchor"
              class="storytype-tagged-text-editor__anchor"
              :data-anchor="anchor"
            ></span>
            <span
              :class="segment.classes"
              :style="segment.style"
              :data-start="segment.start"
              :data-range="segment.rangeId"
              >{{ segment.text }}</span
            >
          </template>
          <span>{{ MIRROR_END }}</span>
        </div>
        <textarea
          ref="areaRef"
          class="storytype-tagged-text-editor__area"
          rows="1"
          :lang="lang"
          :spellcheck="spellcheck"
          :readonly="readonly"
          v-bind="NO_AUTOFILL_ATTRIBUTES"
          autocapitalize="sentences"
          :aria-label="text.editor"
          :aria-describedby="helpId"
          :placeholder="text.placeholder(openKey)"
          @beforeinput="onBeforeInput"
          @input="onInput"
          @keydown="onKeydown"
          @keyup="readSelection"
          @mouseup="readSelection"
          @select="readSelection"
          @focus="readSelection"
          @copy="onCopy"
          @cut="onCut"
          @paste="onPaste"
          @compositionstart="onCompositionStart"
          @compositionend="onCompositionEnd"
        ></textarea>
      </div>
      <TextGutter
        v-if="gutter !== 'none'"
        class="storytype-tagged-text-editor__gutter"
        :marks="marks"
        :tops="placedTops"
        :numbering="gutter"
        :line-count="lineCount"
        :line-height="lineHeight"
        :labels="text.gutter"
        @go="onSection"
      />
    </div>

    <div
      v-if="hints && showMarkers && suggestion !== null && picker === null"
      ref="suggestionCardRef"
      class="storytype-tagged-text-editor__card"
      :style="places.suggestion"
      data-card="suggestion"
    >
      <span class="storytype-tagged-text-editor__seal">{{ typeLabel(suggestion) }}</span>
      <button
        type="button"
        class="storytype-tagged-text-editor__action"
        tabindex="-1"
        data-action="accept"
        @mousedown="keepFocus"
        @click="accept(suggestion)"
      >
        <kbd>Tab</kbd> {{ text.accept }}
      </button>
      <button
        type="button"
        class="storytype-tagged-text-editor__action"
        tabindex="-1"
        data-action="dismiss"
        @mousedown="keepFocus"
        @click="dismiss(suggestion)"
      >
        <kbd>Esc</kbd> {{ text.dismiss }}
      </button>
    </div>

    <div
      v-else-if="hints && canTagSelection"
      ref="selectionCardRef"
      class="storytype-tagged-text-editor__card"
      :style="places.selection"
      data-card="selection"
    >
      <button
        type="button"
        class="storytype-tagged-text-editor__action"
        tabindex="-1"
        data-action="tag-selection"
        @mousedown="keepFocus"
        @click="openPicker()"
      >
        <kbd>{{ openKey }}</kbd> {{ text.tagSelection }}
      </button>
    </div>

    <div
      v-if="picker !== null"
      ref="pickerRef"
      class="storytype-tagged-text-editor__picker"
      :style="places.picker"
      @keydown.capture="onPickerKey"
    >
      <TagPicker
        :options="tagOptions"
        :highlighted="pickerHighlighted"
        :warning="picker.warning"
        :labels="text.picker"
        @choose="onChoose"
        @close="onPickerClose"
      />
    </div>

    <p :id="helpId" class="storytype-tagged-text-editor__for-reader">{{ text.help(openKey) }}</p>
    <div class="storytype-tagged-text-editor__for-reader" role="status" aria-live="polite">
      {{ spoken }}
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue';
import { NO_AUTOFILL_ATTRIBUTES } from '../../../utils/autofill';
import { matchesShortcut, shortcutLabel } from '../../../utils/keyboard-shortcut';
import {
  editBetween,
  paragraphMarks,
  segmentText,
  type TaggedRange,
  type TextAnchor,
  type TextSection,
  type TextSpan,
  widerSelection,
} from '../../../utils/tagged-text';
import { clipboardContent, parseDataClip } from '../../../utils/tagged-text-copy/tagged-text-copy';
import {
  TAGGED_COPY_FORMATS,
  TAGGED_TEXT_MIME,
} from '../../../utils/tagged-text-copy/tagged-text-copy.types';
import TagPicker from '../../molecules/tag-picker/TagPicker.vue';
import TextGutter from '../../molecules/text-gutter/TextGutter.vue';
import type {
  EditorShortcuts,
  TaggedTextEditorEmits,
  TaggedTextEditorExposed,
  TaggedTextEditorLabels,
  TaggedTextEditorProps,
  TagStyle,
} from './TaggedTextEditor.types';
import {
  COMPACT_EDITOR_WIDTH,
  DEFAULT_EDITOR_SHORTCUTS,
  DEFAULT_TAG_STYLE,
  GUTTER_HIDE_MS,
  TAGGED_TEXT_EDITOR_LABELS,
} from './TaggedTextEditor.types';

const props = withDefaults(defineProps<TaggedTextEditorProps>(), {
  ranges: () => [],
  tagStyles: () => ({}),
  tagOptions: () => [],
  gutter: 'paragraphs',
  gutterReveal: 'auto',
  gutterHideDelay: GUTTER_HIDE_MS,
  copyMarkers: true,
  copyFormats: () => TAGGED_COPY_FORMATS,
  showMarkers: true,
  sections: () => [],
  shortcuts: undefined,
  hints: true,
  readonly: false,
  lang: undefined,
  spellcheck: true,
  labels: undefined,
});

const emit = defineEmits<TaggedTextEditorEmits>();

/** Without it, an empty last line gets no height in the drawing and the cursor falls out of place. */
const MIRROR_END = '​';
const CURSOR = 'cursor';
const SUGGESTION = 'suggestion';
const GUTTER = 'gutter:';
const BLOCK_START = 'block-start:';
const BLOCK_END = 'block-end:';
/** How far a card or the box opens from the line it belongs to, in px. */
const CARD_GAP = 6;

const text = computed(
  (): TaggedTextEditorLabels => ({ ...TAGGED_TEXT_EDITOR_LABELS, ...props.labels })
);
const shortcuts = computed(
  (): EditorShortcuts => ({ ...DEFAULT_EDITOR_SHORTCUTS, ...props.shortcuts })
);
const openKey = computed(() =>
  shortcutLabel(shortcuts.value.openPicker[0] ?? 'Control+Space', text.value.keyNames)
);

const id = useId();
const helpId = `${id}-help`;

const rootRef = useTemplateRef<HTMLElement>('rootRef');
const layersRef = useTemplateRef<HTMLElement>('layersRef');
const mirrorRef = useTemplateRef<HTMLElement>('mirrorRef');
const areaRef = useTemplateRef<HTMLTextAreaElement>('areaRef');
const pickerRef = useTemplateRef<HTMLElement>('pickerRef');
const suggestionCardRef = useTemplateRef<HTMLElement>('suggestionCardRef');
const selectionCardRef = useTemplateRef<HTMLElement>('selectionCardRef');

// ─── The drawing of each range ───────────────────────────────────────────────

const styleOf = (range: TaggedRange): TagStyle => props.tagStyles[range.type] ?? DEFAULT_TAG_STYLE;
const typeLabel = (range: TaggedRange): string => styleOf(range).label ?? range.type;
const isSuggested = (range: TaggedRange): boolean => range.status === 'suggested';
const isBlock = (range: TaggedRange): boolean => styleOf(range).shape === 'block';
const lengthOf = (span: TextSpan): number => span.end - span.start;

/** Of the ranges given, the shortest: the one closest to the text. */
const innermost = (ranges: readonly TaggedRange[]): TaggedRange | null =>
  ranges.reduce<TaggedRange | null>(
    (best, range) => (best === null || lengthOf(range) <= lengthOf(best) ? range : best),
    null
  );

// ─── The cursor and what it is on ────────────────────────────────────────────

const selection = ref<TextSpan>({ start: 0, end: 0 });
const collapsed = computed(() => selection.value.start === selection.value.end);

const matchesSelection = (range: TaggedRange): boolean =>
  range.start === selection.value.start && range.end === selection.value.end;

/** The ranges the cursor is in; with a selection, only a range that is exactly it. */
const underCursor = computed(() => {
  const cursor = selection.value.end;
  return props.ranges.filter(range =>
    collapsed.value
      ? lengthOf(range) > 0 && cursor >= range.start && cursor <= range.end
      : matchesSelection(range)
  );
});

const suggestion = computed(() => innermost(underCursor.value.filter(isSuggested)));
const markedUnderCursor = computed(() =>
  innermost(underCursor.value.filter(range => !isSuggested(range)))
);
const current = computed(() => suggestion.value ?? markedUnderCursor.value);

// ─── The tag box ─────────────────────────────────────────────────────────────

const picker = ref<{ target: TextSpan; warning: string | null } | null>(null);
/** The box was left by a key (`Esc`, `Enter`): the focus goes back to the text. */
let pickerLeftByKey = false;

const canTag = computed(() => props.tagOptions.length > 0 && !props.readonly);
const canTagSelection = computed(() => canTag.value && !collapsed.value && picker.value === null);

const pickerHighlighted = computed(() => {
  const type = markedUnderCursor.value?.type;
  return props.tagOptions.some(option => option.id === type) ? (type ?? null) : null;
});

function openPicker(warning?: string) {
  if (!canTag.value) return;
  pickerLeftByKey = false;
  picker.value = { target: { ...selection.value }, warning: warning ?? null };
}

function closePicker() {
  picker.value = null;
}

function onChoose(option: string) {
  const target = picker.value?.target;
  if (target === undefined) return;
  const rangeId = markedUnderCursor.value?.id ?? null;
  picker.value = null;
  goTo(target.start, target.end);
  emit('tag', { option, start: target.start, end: target.end, rangeId });
}

function onPickerKey() {
  pickerLeftByKey = true;
}

function onPickerClose() {
  const target = picker.value?.target;
  picker.value = null;
  // Left by a click somewhere else, the focus stays where the person put it.
  if (target !== undefined && pickerLeftByKey) goTo(target.start, target.end);
}

// ─── What the layer behind the text draws ────────────────────────────────────

interface Decoration extends TextSpan {
  readonly range?: TaggedRange;
  readonly target?: true;
}

const marks = computed(() =>
  props.gutter === 'none' ? [] : paragraphMarks(props.text, props.sections)
);

const blockRanges = computed(() => props.ranges.filter(isBlock));

const anchors = computed((): readonly TextAnchor[] => [
  { name: CURSOR, position: picker.value?.target.start ?? selection.value.start },
  ...(suggestion.value === null ? [] : [{ name: SUGGESTION, position: suggestion.value.start }]),
  ...marks.value.map(mark => ({ name: GUTTER + mark.position, position: mark.position })),
  ...blockRanges.value.flatMap(range => [
    { name: BLOCK_START + range.id, position: range.start },
    { name: BLOCK_END + range.id, position: range.end },
  ]),
]);

const decorations = computed((): readonly Decoration[] => {
  const target = picker.value?.target;
  return [
    ...props.ranges.filter(range => !isBlock(range)).map(range => ({ ...range, range })),
    ...(target !== undefined && target.end > target.start
      ? [{ start: target.start, end: target.end, target: true as const }]
      : []),
  ];
});

const tintOf = (color: string, amount: number): string =>
  `color-mix(in srgb, ${color} ${amount}%, transparent)`;

const segments = computed(() =>
  segmentText({ text: props.text, spans: decorations.value, anchors: anchors.value }).map(
    segment => {
      const range = innermost(
        segment.covering.flatMap(decoration => (decoration.range ? [decoration.range] : []))
      );
      const style = range === null ? null : styleOf(range);
      const isCurrent = range !== null && range.id === current.value?.id;
      return {
        start: segment.start,
        text: segment.text,
        anchors: segment.anchors,
        rangeId: range?.id,
        classes: [
          range === null
            ? null
            : isSuggested(range)
              ? 'storytype-tagged-text-editor__tag storytype-tagged-text-editor__tag--suggested'
              : `storytype-tagged-text-editor__tag storytype-tagged-text-editor__tag--${style?.stroke ?? 'solid'}`,
          isCurrent ? 'storytype-tagged-text-editor__tag--current' : null,
          segment.covering.some(decoration => decoration.target)
            ? 'storytype-tagged-text-editor__target'
            : null,
        ].filter(name => name !== null),
        style:
          style === null
            ? undefined
            : {
                '--_tag-color': style.color,
                '--_tag-fill': style.background ?? tintOf(style.color, 14),
              },
      };
    }
  )
);

// ─── Measuring: only the drawn text knows where its lines break ──────────────

type Place = Record<'left' | 'top', string> & Record<string, string>;

interface DrawnBlock {
  readonly range: TaggedRange;
  readonly label: string;
  readonly status: 'marked' | 'suggested';
  readonly style: Record<string, string>;
}

const tops = ref<Readonly<Record<number, number>>>({});
const lineCount = ref(0);
const lineHeight = ref(0);
const blocks = ref<readonly DrawnBlock[]>([]);
const editorWidth = ref(0);

// ─── The gutter that comes with a scroll ─────────────────────────────────────

/**
 * In `on-scroll` the text keeps the whole width: the gutter slides OVER its
 * left margin, so the lines never break again while the page moves (pushing
 * the text would make it jump under the finger at every scroll).
 */
const onScroll = computed(
  () =>
    props.gutter !== 'none' &&
    (props.gutterReveal === 'on-scroll' ||
      (props.gutterReveal === 'auto' &&
        editorWidth.value > 0 &&
        editorWidth.value < COMPACT_EDITOR_WIDTH))
);

const revealed = ref(false);
let hideTimer: ReturnType<typeof setTimeout> | undefined;

/** Shows the gutter and starts again the time it waits to go. */
function reveal() {
  if (!onScroll.value) return;
  revealed.value = true;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    revealed.value = false;
  }, props.gutterHideDelay);
}

/** The block the cursor is in, which names itself even with the gutter away. */
const currentBlockId = computed(() => {
  const at = selection.value.start;
  return blocks.value.find(block => block.range.start <= at && at <= block.range.end)?.range.id;
});
const places = ref<Readonly<Record<string, Place>>>({});

/**
 * Every mark is in the gutter from the first drawing, and as soon as the text
 * changes: the one not measured yet takes the height of its paragraph as if no
 * line broke, and the measure that follows, before the screen is painted,
 * corrects it. Without this the sections would only exist after the measure.
 */
const placedTops = computed((): Readonly<Record<number, number>> => {
  const placed: Record<number, number> = {};
  for (const mark of marks.value) {
    placed[mark.position] =
      tops.value[mark.position] ?? (mark.number - 1) * lineHeight.value + lineHeight.value / 2;
  }
  return placed;
});

/** The id of a range is the project's: the anchor is found by comparing, not by a selector. */
const anchorElement = (name: string): HTMLElement | undefined =>
  Array.from(mirrorRef.value?.querySelectorAll<HTMLElement>('[data-anchor]') ?? []).find(
    element => element.dataset.anchor === name
  );

const anchorBox = (name: string): DOMRect | undefined =>
  anchorElement(name)?.getBoundingClientRect();

function measureLines() {
  const mirror = mirrorRef.value;
  const layers = layersRef.value?.getBoundingClientRect();
  if (!mirror || !layers) return;
  editorWidth.value = rootRef.value?.getBoundingClientRect().width ?? 0;
  const line = Number.parseFloat(getComputedStyle(mirror).lineHeight);
  lineHeight.value = Number.isFinite(line) && line > 0 ? line : 0;

  const measured: Record<number, number> = {};
  for (const mark of marks.value) {
    const box = anchorBox(GUTTER + mark.position);
    if (box) measured[mark.position] = box.top - layers.top + box.height / 2;
  }
  tops.value = measured;

  if (props.gutter === 'lines' && lineHeight.value > 0) {
    // The drawing stretches to the least height of the area: the text inside it says the lines.
    const drawn = document.createRange();
    drawn.selectNodeContents(mirror);
    const height = drawn.getBoundingClientRect?.().height ?? 0;
    lineCount.value = Math.max(1, Math.round(height / lineHeight.value));
  } else {
    lineCount.value = 0;
  }

  blocks.value = blockRanges.value.flatMap((range): DrawnBlock[] => {
    const first = anchorBox(BLOCK_START + range.id);
    const last = anchorBox(BLOCK_END + range.id);
    if (!first || !last || range.end <= range.start) return [];
    const half = lineHeight.value / 2;
    const top = first.top + first.height / 2 - half - layers.top;
    const bottom = last.top + last.height / 2 + half - layers.top;
    const style = styleOf(range);
    return [
      {
        range,
        label: typeLabel(range),
        status: isSuggested(range) ? 'suggested' : 'marked',
        style: {
          top: `${top}px`,
          height: `${Math.max(0, bottom - top)}px`,
          '--_tag-color': style.color,
          '--_tag-fill': style.background ?? tintOf(style.color, 7),
        },
      },
    ];
  });
}

/** Puts each card under the line of its anchor, without leaving the editor. */
function placeCards() {
  const root = rootRef.value?.getBoundingClientRect();
  if (!root) return;
  // The cards follow the push of the text through the CSS: they are placed as if it were at rest.
  const layers = layersRef.value;
  const transform = layers ? getComputedStyle(layers).transform : 'none';
  const pushed =
    transform && transform !== 'none' && typeof DOMMatrixReadOnly !== 'undefined'
      ? new DOMMatrixReadOnly(transform).m41
      : 0;
  const cards: readonly (readonly [string, HTMLElement | null, string])[] = [
    ['suggestion', suggestionCardRef.value, SUGGESTION],
    ['selection', selectionCardRef.value, CURSOR],
    ['picker', pickerRef.value, CURSOR],
  ];
  const placed: Record<string, Place> = {};
  for (const [name, element, anchor] of cards) {
    const point = anchorBox(anchor);
    if (!element || !point) continue;
    const half = Math.max(0, lineHeight.value - point.height) / 2;
    const left = Math.max(
      0,
      Math.min(point.left - pushed - root.left, root.width - element.offsetWidth)
    );
    placed[name] = { left: `${left}px`, top: `${point.bottom + half + CARD_GAP - root.top}px` };
  }
  places.value = placed;
}

function measure() {
  measureLines();
  placeCards();
}

/** After a change, the drawing is measured, and then the cards that depend on it. */
const remeasure = () =>
  void nextTick(() => {
    measureLines();
    void nextTick(placeCards);
  });

watch([segments, () => props.gutter, picker, suggestion, canTagSelection], remeasure, {
  flush: 'post',
});

watch(picker, open => {
  if (open === null) return;
  // The box that opens out of sight scrolls into it, only as much as it takes.
  void nextTick(() => void nextTick(() => pickerRef.value?.scrollIntoView?.({ block: 'nearest' })));
});

// ─── The typing area follows the text of the project ─────────────────────────

let composing = false;

function setSelection(next: TextSpan) {
  if (next.start === selection.value.start && next.end === selection.value.end) return;
  selection.value = next;
  emit('select', next);
}

function readSelection() {
  const area = areaRef.value;
  if (!area || composing) return;
  // While the area waits for the project to answer, its cursor is not of this text.
  if (area.value !== props.text) return;
  setSelection({ start: area.selectionStart, end: area.selectionEnd });
}

/**
 * Puts the text of the project in the typing area, without touching what is
 * already the same. The cursor goes along with the change: what comes after it
 * moves, and what was inside it lands at its end.
 */
function syncArea() {
  const area = areaRef.value;
  if (!area || area.value === props.text) return;
  const change = editBetween(area.value, props.text);
  const moved = (position: number): number => {
    if (change === null || position <= change.start) return position;
    if (position >= change.start + change.removed) {
      return position + change.inserted.length - change.removed;
    }
    return change.start + change.inserted.length;
  };
  const start = moved(area.selectionStart);
  const end = moved(area.selectionEnd);
  area.value = props.text;
  area.setSelectionRange(start, end);
  setSelection({ start, end });
}

watch(() => props.text, syncArea, { flush: 'post' });

// ─── Copying with or without the markers, and pasting tags back ──────────────

/** Writes the stretch to the clipboard with its markers; `false` leaves the copy to the browser. */
function writeClipboard(event: ClipboardEvent): boolean {
  const area = areaRef.value;
  const data = event.clipboardData;
  if (!area || !data || !props.copyMarkers) return false;
  const span = { start: area.selectionStart, end: area.selectionEnd };
  if (span.end <= span.start) return false;
  const content = clipboardContent({
    text: props.text,
    ranges: props.ranges,
    span,
    withMarkers: true,
    formats: props.copyFormats,
    labelOf: typeLabel,
    styleOf: range => {
      const style = styleOf(range);
      return style.background === undefined
        ? { color: style.color }
        : { color: style.color, background: style.background };
    },
  });
  for (const [type, value] of Object.entries(content)) data.setData(type, value);
  event.preventDefault();
  return true;
}

function onCopy(event: ClipboardEvent) {
  writeClipboard(event);
}

/** Cut: the same as copy, then the stretch leaves the text as any typing would ask. */
function onCut(event: ClipboardEvent) {
  const area = areaRef.value;
  if (!area || props.readonly) return;
  const { selectionStart: start, selectionEnd: end } = area;
  if (!writeClipboard(event)) return;
  area.setRangeText('', start, end, 'end');
  onInput();
}

/**
 * What a tagged text editor copied with `data` comes in as its text, never as
 * the bracketed one that goes with it, and its tags go to the project.
 */
function onPaste(event: ClipboardEvent) {
  const area = areaRef.value;
  if (!area || props.readonly || !props.copyFormats.includes('data')) return;
  const json = event.clipboardData?.getData(TAGGED_TEXT_MIME);
  const clip = json ? parseDataClip(json) : null;
  if (clip === null) return;
  event.preventDefault();
  const at = area.selectionStart;
  area.setRangeText(clip.text, at, area.selectionEnd, 'end');
  onInput();
  if (clip.ranges.length > 0) {
    emit(
      'paste-tags',
      clip.ranges.map(range => ({ ...range, start: range.start + at, end: range.end + at }))
    );
  }
}

function onInput() {
  const area = areaRef.value;
  if (!area || composing) return;
  const asked = area.value;
  const edit = editBetween(props.text, asked, area.selectionStart);
  if (edit === null) return;
  emit('edit', edit, asked);
  emit('update:text', asked);
  // The project took the text, changed it, or refused it: the area shows what it kept.
  void nextTick(() => {
    syncArea();
    readSelection();
  });
}

function onCompositionStart() {
  composing = true;
}

function onCompositionEnd() {
  composing = false;
  onInput();
}

/** The undo of the menu of the browser and of the system goes the same way as the keys. */
function onBeforeInput(event: InputEvent) {
  if (event.inputType === 'historyUndo') {
    event.preventDefault();
    emit('undo');
  } else if (event.inputType === 'historyRedo') {
    event.preventDefault();
    emit('redo');
  }
}

function onSelectionChange() {
  if (document.activeElement === areaRef.value) readSelection();
}

// ─── What the person does ────────────────────────────────────────────────────

const spoken = ref('');

function announce(message: string) {
  // The same text twice in a row is said again only if it changes.
  spoken.value = spoken.value === message ? `${message} ` : message;
  emit('announce', message);
}

const describe = (range: TaggedRange): string => {
  const what = range.label ?? props.text.slice(range.start, range.end).trim();
  return `${typeLabel(range)}: ${what.length > 80 ? `${what.slice(0, 80)}…` : what}`;
};

watch(
  () => current.value?.id,
  (now, before) => {
    const range = current.value;
    if (range === null || now === before) return;
    announce(
      isSuggested(range)
        ? text.value.inSuggestion(describe(range))
        : text.value.inTag(describe(range))
    );
  }
);

/** A card is used with the mouse without taking the focus from the text. */
const keepFocus = (event: MouseEvent) => event.preventDefault();

function focus() {
  areaRef.value?.focus({ preventScroll: true });
}

function goTo(start: number, end: number = start) {
  const area = areaRef.value;
  if (!area) return;
  focus();
  if (area.value !== props.text) syncArea();
  area.setSelectionRange(start, end);
  setSelection({ start: area.selectionStart, end: area.selectionEnd });
  void nextTick(() => {
    anchorElement(CURSOR)?.scrollIntoView?.({ block: 'nearest' });
  });
}

function accept(range: TaggedRange) {
  focus();
  emit('accept', range);
}

function dismiss(range: TaggedRange) {
  focus();
  emit('dismiss', range);
}

function onSection(section: TextSection) {
  goTo(section.target ?? section.position);
  emit('section', section);
}

/**
 * The suggestion after (or before) the one the cursor is on, in the order they
 * start, going around at the ends. From outside a suggestion, the one after (or
 * before) the cursor. Walking from the one the cursor is on, and not from the
 * cursor, is what reaches a suggestion inside another.
 */
function goToSuggestion(direction: 1 | -1) {
  const suggested = props.ranges.filter(isSuggested).sort((a, b) => a.start - b.start);
  const count = suggested.length;
  if (count === 0) return;
  const cursor = selection.value.end;
  const on = suggested.findIndex(range => range.id === suggestion.value?.id);
  const next =
    on >= 0
      ? suggested[(on + direction + count) % count]
      : direction === 1
        ? (suggested.find(range => range.start > cursor) ?? suggested[0])
        : ([...suggested].reverse().find(range => range.end < cursor) ?? suggested[count - 1]);
  if (next) goTo(next.end);
}

const hasNoModifier = (event: KeyboardEvent): boolean =>
  !event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey;

/**
 * Select all, by steps: the tag the cursor is in, then the tag that holds it,
 * and only then, as the browser does, the whole text.
 */
function selectWider(event: KeyboardEvent) {
  const area = areaRef.value;
  if (!area) return;
  const wider = widerSelection(props.ranges, selection.value, props.text.length);
  event.preventDefault();
  area.setSelectionRange(wider.start, wider.end);
  readSelection();
  const range = props.ranges.find(r => r.start === wider.start && r.end === wider.end);
  if (range !== undefined && wider.end - wider.start < props.text.length) {
    announce(text.value.selectedTag(describe(range)));
  }
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  const keys = shortcuts.value;
  if (matchesShortcut(event, keys.openPicker)) {
    event.preventDefault();
    openPicker();
  } else if (matchesShortcut(event, keys.undo)) {
    event.preventDefault();
    emit('undo');
  } else if (matchesShortcut(event, keys.redo)) {
    event.preventDefault();
    emit('redo');
  } else if (matchesShortcut(event, keys.selectAll)) {
    selectWider(event);
  } else if (matchesShortcut(event, keys.nextSuggestion)) {
    event.preventDefault();
    goToSuggestion(1);
  } else if (matchesShortcut(event, keys.previousSuggestion)) {
    event.preventDefault();
    goToSuggestion(-1);
  } else if (suggestion.value !== null && !props.readonly && hasNoModifier(event)) {
    if (event.key === 'Tab') {
      event.preventDefault();
      accept(suggestion.value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      dismiss(suggestion.value);
    }
  }
}

// ─── Life ────────────────────────────────────────────────────────────────────

let observer: ResizeObserver | null = null;

onMounted(() => {
  const area = areaRef.value;
  if (area) {
    area.value = props.text;
    // Giving the text leaves the cursor at its end; the editor starts at the beginning,
    // where `selection` already is, so the first focus does not report a move nobody made.
    area.setSelectionRange(0, 0);
  }
  measure();
  // The font of the sheet may arrive after the mount, and changes where the text breaks.
  void document.fonts?.ready.then(measure);
  document.addEventListener('selectionchange', onSelectionChange);
  // Any scroll that moves the text: the page, the sheet, a panel around it.
  document.addEventListener('scroll', reveal, { capture: true, passive: true });
  // At the first drawing it shows, and goes: the reader learns that it exists.
  void nextTick(reveal);
  if (typeof ResizeObserver !== 'undefined' && mirrorRef.value) {
    observer = new ResizeObserver(measure);
    observer.observe(mirrorRef.value);
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('selectionchange', onSelectionChange);
  document.removeEventListener('scroll', reveal, { capture: true });
  clearTimeout(hideTimer);
  observer?.disconnect();
});

defineExpose<TaggedTextEditorExposed>({ focus, goTo, openPicker, closePicker, announce });
</script>

<style scoped>
.storytype-tagged-text-editor {
  --_font: var(
    --storytype-tagged-text-editor-font,
    system-ui,
    -apple-system,
    'Segoe UI',
    sans-serif
  );
  --_size: var(--storytype-tagged-text-editor-size, 15px);
  --_line: var(--storytype-tagged-text-editor-line-height, 1.8);
  --_text: var(--storytype-tagged-text-editor-text, #1c2333);
  --_muted: var(--storytype-tagged-text-editor-text-muted, #56607a);
  --_surface: var(--storytype-tagged-text-editor-surface, #ffffff);
  --_border: var(--storytype-tagged-text-editor-border, #c3c9d6);
  --_accent: var(--storytype-tagged-text-editor-accent, #2c3f91);
  position: relative;
  min-width: 0;
  color: var(--_text);
  font-family: var(--_font);
}

.storytype-tagged-text-editor__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

/* The gutter comes after the text in the page, so Tab leaves the text for the chips. */
.storytype-tagged-text-editor--with-gutter .storytype-tagged-text-editor__body {
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: var(--storytype-tagged-text-editor-gutter-gap, 18px);
}

.storytype-tagged-text-editor__gutter {
  grid-area: 1 / 1;
}

.storytype-tagged-text-editor__layers {
  position: relative;
  display: grid;
  min-width: 0;
  min-height: var(--storytype-tagged-text-editor-min-height, 240px);
}

.storytype-tagged-text-editor--with-gutter .storytype-tagged-text-editor__layers {
  grid-area: 1 / 2;
}

/* The two layers have to break the line at the same place: same font, same measures. */
.storytype-tagged-text-editor__mirror,
.storytype-tagged-text-editor__area {
  grid-area: 1 / 1;
  box-sizing: border-box;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  font-family: var(--_font);
  font-size: var(--_size);
  font-weight: 400;
  font-kerning: none;
  font-variant-ligatures: none;
  letter-spacing: 0;
  line-height: var(--_line);
  tab-size: 4;
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  word-break: normal;
}

.storytype-tagged-text-editor__mirror {
  position: relative;
  z-index: 1;
  color: var(--_text);
  pointer-events: none;
  user-select: none;
}

.storytype-tagged-text-editor__area {
  position: relative;
  z-index: 2;
  display: block;
  width: 100%;
  height: 100%;
  background: transparent;
  color: transparent;
  caret-color: var(--storytype-tagged-text-editor-caret, var(--_text));
  outline: none;
  overflow: hidden;
  resize: none;
}

.storytype-tagged-text-editor__area::placeholder {
  color: var(--_muted);
  opacity: 1;
}

.storytype-tagged-text-editor__area::selection {
  background: var(--storytype-tagged-text-editor-selection, rgba(44, 63, 145, 0.24));
  color: transparent;
}

/*
 * Never colour alone. A marked tag has a fill and a full line under it; a
 * suggestion has no fill and a dotted line.
 */
.storytype-tagged-text-editor__tag {
  border-radius: 3px;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.storytype-tagged-text-editor__tag--solid {
  background: var(--_tag-fill);
  box-shadow: inset 0 -2px 0 var(--_tag-color);
}

.storytype-tagged-text-editor__tag--dashed,
.storytype-tagged-text-editor__tag--wavy {
  background: var(--_tag-fill);
  text-decoration-line: underline;
  text-decoration-color: var(--_tag-color);
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

.storytype-tagged-text-editor__tag--dashed {
  text-decoration-style: dashed;
}

.storytype-tagged-text-editor__tag--wavy {
  text-decoration-style: wavy;
  text-decoration-thickness: 1.5px;
}

.storytype-tagged-text-editor__tag--suggested {
  text-decoration: underline dotted var(--_tag-color);
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

.storytype-tagged-text-editor__tag--suggested.storytype-tagged-text-editor__tag--current {
  background: var(--_tag-fill);
}

.storytype-tagged-text-editor__tag--current:not(.storytype-tagged-text-editor__tag--suggested) {
  outline: 1px solid var(--_tag-color);
  outline-offset: 0;
}

/* Where the tag chosen in the box will go. */
.storytype-tagged-text-editor__target {
  border-radius: 2px;
  background: var(--storytype-tagged-text-editor-selection, rgba(44, 63, 145, 0.24));
  box-shadow: 0 0 0 1px var(--_accent);
}

/* A block: the lines of the range as one box, with a bar at the left and a chip that names it. */
.storytype-tagged-text-editor__block {
  position: absolute;
  right: -8px;
  left: -10px;
  box-sizing: border-box;
  border-left: 3px solid var(--_tag-color);
  border-radius: 2px;
  background: var(--_tag-fill);
  pointer-events: none;
}

.storytype-tagged-text-editor__block--suggested {
  border-left-style: dotted;
  background: none;
}

.storytype-tagged-text-editor__block-chip {
  position: absolute;
  top: 0;
  right: 6px;
  transform: translateY(-50%);
  padding: 1px 6px;
  border: 1px solid var(--_tag-color);
  border-radius: 999px;
  background: var(--_surface);
  color: var(--_text);
  font-family: var(--_font);
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}

.storytype-tagged-text-editor__block--suggested .storytype-tagged-text-editor__block-chip {
  border-style: dotted;
}

.storytype-tagged-text-editor__card,
.storytype-tagged-text-editor__picker {
  position: absolute;
  z-index: 3;
}

.storytype-tagged-text-editor__card {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  max-width: 100%;
  padding: 4px 8px;
  border: 1px solid var(--_border);
  border-radius: 6px;
  background: var(--_surface);
  box-shadow: 0 4px 14px rgba(15, 35, 55, 0.14);
  color: var(--_muted);
  font-size: 12px;
  line-height: 1.4;
  white-space: nowrap;
}

.storytype-tagged-text-editor__seal {
  color: var(--_text);
  font-weight: 600;
}

.storytype-tagged-text-editor__action {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.storytype-tagged-text-editor__action:hover {
  color: var(--_text);
}

.storytype-tagged-text-editor__card kbd {
  display: inline-block;
  padding: 0 4px;
  border: 1px solid var(--_border);
  border-radius: 3px;
  background: var(--_surface);
  color: var(--_text);
  font-family: inherit;
  font-size: 11px;
}

.storytype-tagged-text-editor__for-reader {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Markers hidden: the text reads clean; the tags are still there. */
.storytype-tagged-text-editor--markers-hidden
.storytype-tagged-text-editor__tag:not(.storytype-tagged-text-editor__target) {
  outline: none;
  background: none;
  box-shadow: none;
  text-decoration: none;
}

.storytype-tagged-text-editor--markers-hidden .storytype-tagged-text-editor__block {
  display: none;
}

/*
  on-scroll: the text takes the whole width and the gutter waits at the left,
  out of sight. A scroll (or the focus on one of its chips) brings it in and
  pushes the text to the right with it, as one piece: the text keeps its width,
  so no line breaks again, and its end goes past the right edge for a moment.
  The body clips what goes past, with room at the left for the bar of a block.
*/
.storytype-tagged-text-editor--on-scroll {
  --_shift: calc(
    var(--storytype-text-gutter-width, 44px) +
    var(--storytype-tagged-text-editor-gutter-gap, 18px)
  );
}

.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__body {
  position: relative;
  grid-template-columns: minmax(0, 1fr);
  column-gap: 0;
  margin-left: -12px;
  padding-left: 12px;
  overflow-x: clip;
}

.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__layers {
  grid-area: 1 / 1;
  transition: transform 0.25s ease;
}

.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__gutter {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 12px;
  /* Past the left edge of the body, which clips it out of sight. */
  transform: translateX(calc(-100% - 24px));
  transition: transform 0.25s ease;
}

.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__layers,
.storytype-tagged-text-editor--on-scroll:has(.storytype-tagged-text-editor__gutter:focus-within)
  .storytype-tagged-text-editor__layers {
  transform: translateX(var(--_shift));
}

.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__gutter,
.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__gutter:focus-within {
  transform: none;
}

/* The cards follow the text they point at. */
.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__card,
.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__picker {
  transition: translate 0.25s ease;
}

.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__card,
.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__picker {
  translate: var(--_shift) 0;
}

/* The names of the blocks come with the gutter, and stay at the right edge while the text moves. */
.storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__block-chip {
  opacity: 0;
  transition:
    opacity 0.25s ease,
    translate 0.25s ease;
}

.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__block-chip {
  /* a little further in than at rest, so the body does not clip its round end */
  translate: calc(-1 * var(--_shift) - 6px) 0;
}

.storytype-tagged-text-editor--revealed .storytype-tagged-text-editor__block-chip,
.storytype-tagged-text-editor--on-scroll
  .storytype-tagged-text-editor__block--current
  .storytype-tagged-text-editor__block-chip {
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__layers,
  .storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__gutter,
  .storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__card,
  .storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__picker,
  .storytype-tagged-text-editor--on-scroll .storytype-tagged-text-editor__block-chip {
    transition: none;
  }
}

@media (forced-colors: active) {
  .storytype-tagged-text-editor__mirror {
    color: CanvasText;
  }

  .storytype-tagged-text-editor__area {
    caret-color: CanvasText;
  }
}

@media print {
  .storytype-tagged-text-editor__card,
  .storytype-tagged-text-editor__picker,
  .storytype-tagged-text-editor__block-chip {
    display: none;
  }
}
</style>
