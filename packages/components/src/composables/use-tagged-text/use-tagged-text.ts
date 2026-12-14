import { computed, ref, shallowRef } from 'vue';
import {
  type EditHistory,
  canRedo as historyCanRedo,
  canUndo as historyCanUndo,
  recordEdit,
  redoEdit,
  startHistory,
  undoEdit,
} from '../../utils/edit-history';
import { createTabIds } from '../../utils/tab-id';
import { applyTextEdit, type TaggedRange } from '../../utils/tagged-text';
import type {
  TaggedTextState,
  UseTaggedTextOptions,
  UseTaggedTextReturn,
} from './use-tagged-text.types';

const nextRangeId = createTabIds('tag');

/**
 * The text, the ranges and the undo history of a tagged text, ready to wire
 * to the tagged text editor: `:text`, `:ranges`, `@edit`, `@tag`, `@accept`,
 * `@dismiss`, `@undo` and `@redo`. A project with a state of its own does not
 * need it: the pure functions it is made of are in `utils/tagged-text` and
 * `utils/edit-history`.
 */
export function useTaggedText(
  initial: TaggedTextState,
  options: UseTaggedTextOptions = {}
): UseTaggedTextReturn {
  const history = shallowRef<EditHistory<TaggedTextState>>(startHistory(initial));
  const lastRemoved = ref<readonly TaggedRange[]>([]);
  const keepTouched = options.keepTouched ?? (range => range.status !== 'suggested');

  const mayOverlap = options.mayOverlap ?? (() => false);

  const present = computed(() => history.value.present);

  function record(next: TaggedTextState, group?: string) {
    history.value = recordEdit(history.value, next, {
      ...(group === undefined ? {} : { group }),
      ...(options.historyLimit === undefined ? {} : { limit: options.historyLimit }),
    });
  }

  return {
    text: computed(() => present.value.text),
    ranges: computed(() => present.value.ranges),
    canUndo: computed(() => historyCanUndo(history.value)),
    canRedo: computed(() => historyCanRedo(history.value)),
    lastRemoved,

    applyEdit(edit) {
      const edited = applyTextEdit(present.value.text, present.value.ranges, edit);
      const dropped = edited.touched.filter(range => !keepTouched(range, edited.text));
      const ranges = edited.spans.filter(range => !dropped.includes(range));
      lastRemoved.value = [...edited.removed, ...dropped];
      // Typing on is one step; an edit that takes a tag away is a step of its own.
      record({ text: edited.text, ranges }, lastRemoved.value.length === 0 ? 'typing' : undefined);
    },

    tag(span, type, label) {
      if (span.end <= span.start) return null;
      const range: TaggedRange = {
        id: nextRangeId(),
        start: span.start,
        end: span.end,
        type,
        ...(label === undefined ? {} : { label }),
      };
      const ranges = [
        ...present.value.ranges.filter(
          other => other.end <= range.start || other.start >= range.end || mayOverlap(range, other)
        ),
        range,
      ].sort((a, b) => a.start - b.start);
      record({ text: present.value.text, ranges });
      return range;
    },

    retag(id, type) {
      const ranges = present.value.ranges.map(range =>
        range.id === id ? { ...range, type } : range
      );
      record({ text: present.value.text, ranges });
    },

    accept(id) {
      const ranges = present.value.ranges.map((range): TaggedRange => {
        if (range.id !== id) return range;
        const { status: _status, ...marked } = range;
        return marked;
      });
      record({ text: present.value.text, ranges });
    },

    remove(id) {
      const ranges = present.value.ranges.filter(range => range.id !== id);
      if (ranges.length === present.value.ranges.length) return;
      record({ text: present.value.text, ranges });
    },

    addPasted(pasted) {
      const taken: TaggedRange[] = [];
      for (const range of pasted) {
        const fits =
          range.start >= 0 && range.end > range.start && range.end <= present.value.text.length;
        const fresh: TaggedRange = { ...range, id: nextRangeId() };
        const clear = [...present.value.ranges, ...taken].every(
          other => other.end <= fresh.start || other.start >= fresh.end || mayOverlap(fresh, other)
        );
        if (fits && clear) taken.push(fresh);
      }
      if (taken.length > 0) {
        const ranges = [...present.value.ranges, ...taken].sort((a, b) => a.start - b.start);
        record({ text: present.value.text, ranges });
      }
      return taken;
    },

    undo() {
      history.value = undoEdit(history.value);
    },

    redo() {
      history.value = redoEdit(history.value);
    },

    reset(state) {
      history.value = startHistory(state);
      lastRemoved.value = [];
    },
  };
}
