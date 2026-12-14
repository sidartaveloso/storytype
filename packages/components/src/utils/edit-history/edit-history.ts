import type { EditHistory, RecordOptions } from './edit-history.types';

export const DEFAULT_HISTORY_LIMIT = 300;

export function startHistory<T>(present: T): EditHistory<T> {
  return { past: [], present, future: [], group: null };
}

/** A new present. What had been undone is gone: there is nothing left to redo. */
export function recordEdit<T>(
  history: EditHistory<T>,
  next: T,
  options: RecordOptions = {}
): EditHistory<T> {
  const group = options.group ?? null;
  if (group !== null && group === history.group) {
    return { ...history, present: next, future: [] };
  }
  const limit = options.limit ?? DEFAULT_HISTORY_LIMIT;
  return {
    past: [...history.past, history.present].slice(-limit),
    present: next,
    future: [],
    group,
  };
}

/** One step back; the same history when there is nothing to undo. */
export function undoEdit<T>(history: EditHistory<T>): EditHistory<T> {
  const previous = history.past[history.past.length - 1];
  if (previous === undefined) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    group: null,
  };
}

/** One step forward; the same history when there is nothing to redo. */
export function redoEdit<T>(history: EditHistory<T>): EditHistory<T> {
  const [next, ...rest] = history.future;
  if (next === undefined) return history;
  return {
    past: [...history.past, history.present],
    present: next,
    future: rest,
    group: null,
  };
}

export function canUndo<T>(history: EditHistory<T>): boolean {
  return history.past.length > 0;
}

export function canRedo<T>(history: EditHistory<T>): boolean {
  return history.future.length > 0;
}
