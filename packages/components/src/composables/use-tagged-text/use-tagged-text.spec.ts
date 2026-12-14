import { describe, expect, it } from 'vitest';
import type { TaggedRange } from '../../utils/tagged-text';
import { useTaggedText } from './use-tagged-text';

const TEXT = 'Mara Voss lights the north lantern at dusk.';
const NAME: TaggedRange = { id: 'name', start: 0, end: 9, type: 'person' };
const TIME: TaggedRange = { id: 'time', start: 34, end: 42, type: 'date', status: 'suggested' };

const start = () => useTaggedText({ text: TEXT, ranges: [NAME, TIME] });

describe('useTaggedText', () => {
  it('starts from the text and the ranges given, with nothing to undo', () => {
    const doc = start();
    expect(doc.text.value).toBe(TEXT);
    expect(doc.ranges.value).toEqual([NAME, TIME]);
    expect(doc.canUndo.value).toBe(false);
    expect(doc.canRedo.value).toBe(false);
  });

  it('an edit moves the ranges that come after it', () => {
    const doc = start();
    doc.applyEdit({ start: 10, removed: 6, inserted: 'tends' });
    expect(doc.text.value).toBe('Mara Voss tends the north lantern at dusk.');
    expect(doc.ranges.value).toEqual([NAME, { ...TIME, start: 33, end: 41 }]);
    expect(doc.lastRemoved.value).toEqual([]);
  });

  it('typing on is one undo step', () => {
    const doc = start();
    doc.applyEdit({ start: TEXT.length, removed: 0, inserted: ' ' });
    doc.applyEdit({ start: TEXT.length + 1, removed: 0, inserted: 'O' });
    doc.applyEdit({ start: TEXT.length + 2, removed: 0, inserted: 'k' });
    expect(doc.text.value).toBe(`${TEXT} Ok`);
    doc.undo();
    expect(doc.text.value).toBe(TEXT);
    doc.redo();
    expect(doc.text.value).toBe(`${TEXT} Ok`);
  });

  it('a marked tag whose text is edited holds; a suggestion goes', () => {
    const doc = start();
    doc.applyEdit({ start: 5, removed: 4, inserted: 'Vale' });
    expect(doc.ranges.value.map(range => range.id)).toEqual(['name', 'time']);
    doc.applyEdit({ start: 36, removed: 1, inserted: 'a' });
    expect(doc.ranges.value.map(range => range.id)).toEqual(['name']);
    expect(doc.lastRemoved.value.map(range => range.id)).toEqual(['time']);
  });

  it('the project says what a touched range is worth', () => {
    const doc = useTaggedText({ text: TEXT, ranges: [NAME] }, { keepTouched: () => false });
    doc.applyEdit({ start: 5, removed: 4, inserted: 'Vale' });
    expect(doc.ranges.value).toEqual([]);
  });

  it('an edit that cuts through a tag removes it, and undo brings it back', () => {
    const doc = start();
    doc.applyEdit({ start: 5, removed: 10, inserted: '' });
    expect(doc.ranges.value.map(range => range.id)).toEqual(['time']);
    expect(doc.lastRemoved.value).toEqual([NAME]);
    doc.undo();
    expect(doc.ranges.value).toEqual([NAME, TIME]);
  });

  it('tags a stretch, replacing what it overlaps, in the order of the text', () => {
    const doc = start();
    const place = doc.tag({ start: 21, end: 34 }, 'place', 'The north lantern');
    expect(place).toMatchObject({ start: 21, end: 34, type: 'place', label: 'The north lantern' });
    expect(doc.ranges.value.map(range => range.type)).toEqual(['person', 'place', 'date']);
    doc.tag({ start: 0, end: 4 }, 'role');
    expect(doc.ranges.value.map(range => range.type)).toEqual(['role', 'place', 'date']);
  });

  it('keeps what the new tag overlaps when the project says the two may stay together', () => {
    const doc = useTaggedText(
      { text: TEXT, ranges: [NAME] },
      { mayOverlap: (added, existing) => added.type === 'decision' || existing.type === 'decision' }
    );
    doc.tag({ start: 0, end: TEXT.length }, 'decision');
    expect(doc.ranges.value.map(range => range.type)).toEqual(['person', 'decision']);
    doc.tag({ start: 21, end: 34 }, 'place');
    expect(doc.ranges.value.map(range => range.type)).toEqual(['person', 'decision', 'place']);
  });

  it('does not tag an empty stretch', () => {
    const doc = start();
    expect(doc.tag({ start: 4, end: 4 }, 'place')).toBeNull();
    expect(doc.canUndo.value).toBe(false);
  });

  it('accepting a suggestion makes it a marked tag; removing takes it away', () => {
    const doc = start();
    doc.accept('time');
    expect(doc.ranges.value[1]).toEqual({ id: 'time', start: 34, end: 42, type: 'date' });
    doc.remove('time');
    expect(doc.ranges.value).toEqual([NAME]);
    doc.undo();
    doc.undo();
    expect(doc.ranges.value).toEqual([NAME, TIME]);
  });

  it('changes the type of a range', () => {
    const doc = start();
    doc.retag('name', 'role');
    expect(doc.ranges.value[0]).toEqual({ ...NAME, type: 'role' });
  });

  it('removing what is not there records nothing', () => {
    const doc = start();
    doc.remove('nothing');
    expect(doc.canUndo.value).toBe(false);
  });

  it('takes the pasted tags with new ids, and leaves out the ones that would overlap', () => {
    const doc = start();
    const taken = doc.addPasted([
      { id: 'copied-1', start: 21, end: 33, type: 'thing' },
      { id: 'copied-2', start: 5, end: 12, type: 'person' },
      { id: 'copied-3', start: 40, end: 99, type: 'date' },
    ]);
    expect(taken).toHaveLength(1);
    expect(taken[0]?.id).not.toBe('copied-1');
    expect(doc.ranges.value.map(range => range.type)).toEqual(['person', 'thing', 'date']);
    doc.undo();
    expect(doc.ranges.value).toEqual([NAME, TIME]);
    expect(doc.addPasted([])).toEqual([]);
  });

  it('starts over with a clean history', () => {
    const doc = start();
    doc.tag({ start: 21, end: 34 }, 'place');
    doc.reset({ text: 'New.', ranges: [] });
    expect(doc.text.value).toBe('New.');
    expect(doc.canUndo.value).toBe(false);
  });
});
