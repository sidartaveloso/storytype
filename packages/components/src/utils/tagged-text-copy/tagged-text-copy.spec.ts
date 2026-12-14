import { describe, expect, it } from 'vitest';
import type { TaggedRange } from '../tagged-text/tagged-text.types';
import {
  bracketedText,
  clipboardContent,
  dataClip,
  htmlText,
  parseDataClip,
  rangesInSpan,
} from './tagged-text-copy';
import { TAGGED_TEXT_MIME } from './tagged-text-copy.types';

const text = 'Mara Voss took the chair.\nThe lamp is lit at dusk.';
const person: TaggedRange = { id: 'p', type: 'person', start: 0, end: 9 };
const role: TaggedRange = { id: 'r', type: 'role', start: 15, end: 24, status: 'suggested' };
const decision: TaggedRange = { id: 'd', type: 'decision', start: 26, end: 50 };
const ranges = [decision, role, person];
const labels: Record<string, string> = { person: 'Person', role: 'Role', decision: 'Decision' };
const labelOf = (range: TaggedRange) => labels[range.type] ?? range.type;
const whole = { start: 0, end: text.length };

describe('rangesInSpan', () => {
  it('keeps the ranges that touch the stretch, cut to it and counted from its start', () => {
    expect(rangesInSpan(ranges, { start: 5, end: 20 })).toEqual([
      { ...role, start: 10, end: 15 },
      { ...person, start: 0, end: 4 },
    ]);
  });

  it('leaves out the ranges that only touch its edges', () => {
    expect(rangesInSpan([person], { start: 9, end: 12 })).toEqual([]);
  });
});

describe('bracketedText', () => {
  it('puts each marked tag around its stretch, with the name of its type; a suggestion stays out', () => {
    expect(bracketedText({ text, ranges, span: whole, labelOf })).toBe(
      '[Person: Mara Voss] took the chair.\n[Decision: The lamp is lit at dusk.]'
    );
  });

  it('nests a tag inside a longer one, and closes the inner one first', () => {
    const lamp: TaggedRange = { id: 'l', type: 'thing', start: 30, end: 34 };
    expect(bracketedText({ text, ranges: [decision, lamp], span: { start: 26, end: 50 } })).toBe(
      '[decision: The [thing: lamp] is lit at dusk.]'
    );
  });

  it('takes the type itself when there is no name for it', () => {
    expect(bracketedText({ text, ranges: [person], span: { start: 0, end: 13 } })).toBe(
      '[person: Mara Voss] too'
    );
  });
});

describe('htmlText', () => {
  it('draws a marked tag with fill and full line and the name as title; a suggestion stays out', () => {
    const html = htmlText({
      text,
      ranges: [person, role],
      span: { start: 0, end: 25 },
      labelOf,
      styleOf: range => ({ color: range.type === 'person' ? '#123456' : '#abcdef' }),
    });
    expect(html).toContain('<mark title="Person" data-type="person"');
    expect(html).toContain('border-bottom:2px solid #123456');
    expect(html).toContain('background:color-mix(in srgb, #123456 14%, transparent)');
    expect(html).not.toContain('#abcdef');
    expect(html).toContain('</mark> took the chair.');
    expect(html).toContain('>Mara Voss</mark> took ');
  });

  it('escapes the text and keeps the line breaks', () => {
    const html = htmlText({ text: 'a <b> & c\nd', ranges: [], span: { start: 0, end: 11 } });
    expect(html).toBe('<div style="white-space:pre-wrap">a &lt;b&gt; &amp; c<br>d</div>');
  });
});

describe('dataClip and parseDataClip', () => {
  it('carry the copied text and its ranges, suggestions included, and read them back', () => {
    const json = dataClip({ text, ranges, span: { start: 0, end: 25 } });
    expect(parseDataClip(json)).toEqual({
      text: 'Mara Voss took the chair.',
      ranges: [role, person],
    });
  });

  it('give null for what is not a clip, and drop the ranges that do not fit', () => {
    expect(parseDataClip('not json')).toBeNull();
    expect(parseDataClip('{"text": 3}')).toBeNull();
    expect(
      parseDataClip(
        JSON.stringify({
          text: 'abc',
          ranges: [
            { id: 'x', type: 't', start: 0, end: 9 },
            { id: 'y', type: 't', start: 0, end: 2 },
            'z',
          ],
        })
      )
    ).toEqual({ text: 'abc', ranges: [{ id: 'y', type: 't', start: 0, end: 2 }] });
  });
});

describe('clipboardContent', () => {
  const request = { text, ranges, span: { start: 0, end: 25 }, labelOf };

  it('without markers, only the plain text', () => {
    expect(clipboardContent({ ...request, withMarkers: false })).toEqual({
      'text/plain': 'Mara Voss took the chair.',
    });
  });

  it('with markers, every format by default, the bracketed text as the plain one', () => {
    const content = clipboardContent({ ...request, withMarkers: true });
    expect(Object.keys(content)).toEqual(['text/plain', 'text/html', TAGGED_TEXT_MIME]);
    expect(content['text/plain']).toBe('[Person: Mara Voss] took the chair.');
  });

  it('only the formats that are on; without brackets the plain text stays plain', () => {
    const content = clipboardContent({ ...request, withMarkers: true, formats: ['html'] });
    expect(Object.keys(content)).toEqual(['text/plain', 'text/html']);
    expect(content['text/plain']).toBe('Mara Voss took the chair.');
  });
});
