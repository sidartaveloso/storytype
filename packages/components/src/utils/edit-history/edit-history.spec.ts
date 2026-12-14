import { describe, expect, it } from 'vitest';
import { canRedo, canUndo, recordEdit, redoEdit, startHistory, undoEdit } from './edit-history';

describe('edit history', () => {
  it('starts with nothing to undo or redo', () => {
    const history = startHistory('a');
    expect(history.present).toBe('a');
    expect(canUndo(history)).toBe(false);
    expect(canRedo(history)).toBe(false);
    expect(undoEdit(history)).toBe(history);
    expect(redoEdit(history)).toBe(history);
  });

  it('undoes and redoes step by step', () => {
    const history = recordEdit(recordEdit(startHistory('a'), 'ab'), 'abc');
    const back = undoEdit(history);
    expect(back.present).toBe('ab');
    expect(undoEdit(back).present).toBe('a');
    expect(redoEdit(back).present).toBe('abc');
  });

  it('records in a row with the same group are one step', () => {
    let history = startHistory('');
    for (const text of ['h', 'he', 'hey']) history = recordEdit(history, text, { group: 'typing' });
    expect(history.past).toEqual(['']);
    expect(undoEdit(history).present).toBe('');
  });

  it('another group, or no group, starts a new step', () => {
    let history = recordEdit(startHistory(''), 'a', { group: 'typing' });
    history = recordEdit(history, 'a [tag]', { group: 'tagging' });
    history = recordEdit(history, 'a [tag] b');
    history = recordEdit(history, 'a [tag] b c');
    expect(history.past).toEqual(['', 'a', 'a [tag]', 'a [tag] b']);
  });

  it('typing again after an undo starts a new step, even in the same group', () => {
    let history = recordEdit(startHistory(''), 'a', { group: 'typing' });
    history = recordEdit(history, 'ab', { group: 'typing' });
    history = recordEdit(undoEdit(history), 'x', { group: 'typing' });
    expect(history.past).toEqual(['']);
    expect(history.present).toBe('x');
  });

  it('a new record forgets what had been undone', () => {
    const history = recordEdit(undoEdit(recordEdit(startHistory('a'), 'ab')), 'ax');
    expect(canRedo(history)).toBe(false);
    expect(redoEdit(history)).toBe(history);
  });

  it('keeps only the newest steps up to the limit', () => {
    let history = startHistory(0);
    for (let n = 1; n <= 5; n += 1) history = recordEdit(history, n, { limit: 2 });
    expect(history.past).toEqual([3, 4]);
    expect(history.present).toBe(5);
  });
});
