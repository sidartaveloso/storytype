import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { TAGGED_TEXT_MIME } from '../../../utils/tagged-text-copy';
import {
  generateMockData,
  stretchOf,
  TAGGED_RANGES_MOCK,
  TAGGED_TEXT_SAMPLE,
  TEXT_SECTIONS_MOCK,
  taggedTextEditorEmptyMock,
  taggedTextEditorMock,
  taggedTextEditorNoGutterMock,
  taggedTextEditorPortugueseMock,
  taggedTextEditorReadonlyMock,
} from './TaggedTextEditor.mock';
import type { TaggedTextEditorExposed, TaggedTextEditorProps } from './TaggedTextEditor.types';
import { GUTTER_HIDE_MS, TAGGED_TEXT_EDITOR_LABELS as T } from './TaggedTextEditor.types';
import TaggedTextEditor from './TaggedTextEditor.vue';

const P = 'storytype-tagged-text-editor';

function mountEditor(props: TaggedTextEditorProps = taggedTextEditorMock) {
  return mount(TaggedTextEditor, { props, attachTo: document.body });
}

type Editor = ReturnType<typeof mountEditor>;

const areaOf = (w: Editor) => w.get('textarea').element as HTMLTextAreaElement;
const exposed = (w: Editor) => w.vm as unknown as TaggedTextEditorExposed;
const rangeOf = (id: string) => {
  const range = TAGGED_RANGES_MOCK.find(r => r.id === id);
  if (!range) throw new Error(`No range ${id}`);
  return range;
};

/** Puts the cursor (or a selection) in the area, as the keyboard or the mouse would. */
async function select(w: Editor, start: number, end: number = start) {
  const area = areaOf(w);
  area.focus();
  area.setSelectionRange(start, end);
  await w.get('textarea').trigger('keyup');
}

/** Types over the selection, as the browser does before `input`. */
async function type(w: Editor, typed: string) {
  const area = areaOf(w);
  const start = area.selectionStart;
  area.value = area.value.slice(0, start) + typed + area.value.slice(area.selectionEnd);
  area.setSelectionRange(start + typed.length, start + typed.length);
  await w.get('textarea').trigger('input');
}

const press = (w: Editor, key: string, modifiers: Record<string, boolean> = {}) =>
  w.get('textarea').trigger('keydown', { key, ...modifiers });

describe('TaggedTextEditor', () => {
  it('puts the text in a plain typing area with a name and a description', () => {
    const w = mountEditor();
    const area = w.get('textarea');
    expect(areaOf(w).value).toBe(TAGGED_TEXT_SAMPLE);
    expect(area.attributes('aria-label')).toBe(T.editor);
    expect(w.get(`#${area.attributes('aria-describedby')}`).text()).toBe(T.help('Ctrl+Space'));
    expect(area.attributes('lang')).toBe('en');
    expect(area.attributes('autocomplete')).toBe('off');
    w.unmount();
  });

  it('draws the same text behind the area, hidden from the screen reader', () => {
    const w = mountEditor();
    const mirror = w.get(`.${P}__mirror`);
    expect(mirror.attributes('aria-hidden')).toBe('true');
    expect(mirror.text().replace('​', '')).toBe(TAGGED_TEXT_SAMPLE.trim());
    w.unmount();
  });

  it('a marked tag has a full line; a suggestion is dotted, whatever its type', () => {
    const w = mountEditor();
    const drawn = (id: string) => w.get(`.${P}__mirror [data-range="${id}"]`);
    expect(drawn('person-1').text()).toBe('Mara Voss');
    expect(drawn('person-1').classes()).toContain(`${P}__tag--solid`);
    expect(drawn('role-1').classes()).toContain(`${P}__tag--dashed`);
    expect(drawn('person-3').classes()).toContain(`${P}__tag--suggested`);
    expect(drawn('person-3').classes()).not.toContain(`${P}__tag--solid`);
    // The wavy line of the type gives way to the dotted one while it is a suggestion.
    expect(drawn('deadline-1').classes()).toContain(`${P}__tag--suggested`);
    expect(drawn('deadline-1').classes()).not.toContain(`${P}__tag--wavy`);
    w.unmount();
  });

  it('takes the colour of each type from the map, and a default for a type not on it', () => {
    const w = mountEditor({
      text: 'A river and a hill.',
      ranges: [
        { id: 'a', start: 2, end: 7, type: 'person' },
        { id: 'b', start: 14, end: 18, type: 'unknown' },
      ],
      tagStyles: { person: { color: '#1d4ed8', background: '#dbeafe' } },
    });
    const style = (id: string) => w.get(`[data-range="${id}"]`).attributes('style');
    expect(style('a')).toContain('--_tag-color: #1d4ed8');
    expect(style('a')).toContain('--_tag-fill: #dbeafe');
    expect(style('b')).toContain('--_tag-color: #2c3f91');
    w.unmount();
  });

  it('asks for the text the person typed, as a text and as one edit', async () => {
    const w = mountEditor();
    await select(w, 0);
    await type(w, 'X');
    expect(w.emitted('update:text')).toEqual([[`X${TAGGED_TEXT_SAMPLE}`]]);
    expect(w.emitted('edit')).toEqual([
      [{ start: 0, removed: 0, inserted: 'X' }, `X${TAGGED_TEXT_SAMPLE}`],
    ]);
    w.unmount();
  });

  it('a text the project does not take goes back to what it was', async () => {
    const w = mountEditor();
    await select(w, 5);
    await type(w, 'nope');
    await nextTick();
    await nextTick();
    expect(areaOf(w).value).toBe(TAGGED_TEXT_SAMPLE);
    expect(areaOf(w).selectionStart).toBe(5);
    w.unmount();
  });

  it('follows the text the project gives, and takes the cursor along', async () => {
    const w = mountEditor();
    await select(w, 10);
    await w.setProps({ text: `>> ${TAGGED_TEXT_SAMPLE}` });
    await nextTick();
    expect(areaOf(w).value).toBe(`>> ${TAGGED_TEXT_SAMPLE}`);
    expect(areaOf(w).selectionStart).toBe(13);
    expect(w.emitted('select')?.at(-1)).toEqual([{ start: 13, end: 13 }]);
    w.unmount();
  });

  it('says where the cursor went, once for each place', async () => {
    const w = mountEditor();
    await select(w, 4, 9);
    await select(w, 4, 9);
    expect(w.emitted('select')).toEqual([[{ start: 4, end: 9 }]]);
    w.unmount();
  });

  it('opens the tag box with the shortcut, and says what was chosen and where', async () => {
    const w = mountEditor();
    const lantern = stretchOf(TAGGED_TEXT_SAMPLE, 'the north lantern');
    await select(w, lantern.start, lantern.end);
    await press(w, ' ', { ctrlKey: true });
    const field = w.get('[role="combobox"]');
    expect(w.get(`.${P}__target`).text()).toBe('the north lantern');
    await field.trigger('keydown', { key: 'End' });
    await field.trigger('keydown', { key: 'Enter' });
    expect(w.emitted('tag')).toEqual([[{ option: 'decision', ...lantern, rangeId: null }]]);
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    expect(document.activeElement).toBe(areaOf(w));
    w.unmount();
  });

  it('the other shortcut opens the box too, and Esc gives the focus back to the text', async () => {
    const w = mountEditor();
    await select(w, 3);
    await press(w, '.', { ctrlKey: true });
    await w.get('[role="combobox"]').trigger('keydown', { key: 'Escape' });
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    expect(w.emitted('tag')).toBeUndefined();
    expect(document.activeElement).toBe(areaOf(w));
    w.unmount();
  });

  it('on a marked tag, the box opens on its type and says which range it is', async () => {
    const w = mountEditor();
    const name = rangeOf('person-1');
    await select(w, name.start + 2);
    await press(w, ' ', { ctrlKey: true });
    expect(w.get('[aria-selected="true"]').text()).toContain('Person');
    await w.get('[role="combobox"]').trigger('keydown', { key: 'ArrowDown' });
    await w.get('[role="combobox"]').trigger('keydown', { key: 'Enter' });
    expect(w.emitted('tag')?.[0]?.[0]).toMatchObject({ option: 'role', rangeId: 'person-1' });
    w.unmount();
  });

  it('takes other shortcuts, and shows the first of them', async () => {
    const w = mountEditor({ ...taggedTextEditorEmptyMock, shortcuts: { openPicker: ['Alt+t'] } });
    expect(w.get('textarea').attributes('placeholder')).toBe(T.placeholder('Alt+T'));
    await press(w, ' ', { ctrlKey: true });
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    await press(w, 't', { altKey: true });
    expect(w.find('[role="combobox"]').exists()).toBe(true);
    w.unmount();
  });

  it('with nothing to offer, the box does not open', async () => {
    const w = mountEditor({ text: 'Plain text.' });
    await press(w, ' ', { ctrlKey: true });
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    w.unmount();
  });

  it('the host opens the box again with the reason the choice did not hold', async () => {
    const w = mountEditor();
    await select(w, 3);
    exposed(w).openPicker('Not a date.');
    await nextTick();
    expect(w.get('.storytype-tag-picker__warning').text()).toBe('Not a date.');
    exposed(w).closePicker();
    await nextTick();
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    w.unmount();
  });

  it('on a suggestion, Tab accepts and Esc dismisses; elsewhere, the keys are left alone', async () => {
    const w = mountEditor();
    const deadline = rangeOf('deadline-1');
    await select(w, 0);
    await press(w, 'Tab');
    expect(w.emitted('accept')).toBeUndefined();
    await select(w, deadline.end);
    expect(w.get('[data-card="suggestion"]').text()).toContain('Deadline');
    await press(w, 'Tab');
    await press(w, 'Escape');
    expect(w.emitted('accept')).toEqual([[deadline]]);
    expect(w.emitted('dismiss')).toEqual([[deadline]]);
    w.unmount();
  });

  it('the card of the suggestion does by the mouse what the keys do', async () => {
    const w = mountEditor();
    const deadline = rangeOf('deadline-1');
    await select(w, deadline.end);
    await w.get('[data-action="accept"]').trigger('click');
    await w.get('[data-action="dismiss"]').trigger('click');
    expect(w.emitted('accept')).toEqual([[deadline]]);
    expect(w.emitted('dismiss')).toEqual([[deadline]]);
    w.unmount();
  });

  it('a selection shows the key that tags it, and the card opens the box', async () => {
    const w = mountEditor();
    const lantern = stretchOf(TAGGED_TEXT_SAMPLE, 'the north lantern');
    await select(w, lantern.start, lantern.end);
    const card = w.get('[data-card="selection"]');
    expect(card.text()).toBe(`Ctrl+Space ${T.tagSelection}`);
    await w.get('[data-action="tag-selection"]').trigger('click');
    expect(w.find('[role="combobox"]').exists()).toBe(true);
    expect(w.find('[data-card="selection"]').exists()).toBe(false);
    w.unmount();
  });

  it('shows no card when the host turns the hints off', async () => {
    const w = mountEditor({ ...taggedTextEditorMock, hints: false });
    await select(w, rangeOf('deadline-1').end);
    expect(w.find('[data-card]').exists()).toBe(false);
    await press(w, 'Tab');
    expect(w.emitted('accept')).toHaveLength(1);
    w.unmount();
  });

  it('walks the suggestions with the shortcuts, going around at the ends', async () => {
    const w = mountEditor();
    const [first, , last] = TAGGED_RANGES_MOCK.filter(r => r.status === 'suggested').sort(
      (a, b) => a.start - b.start
    );
    await select(w, 0);
    await press(w, 'F7', { altKey: true });
    expect(areaOf(w).selectionStart).toBe(first?.end);
    await press(w, 'F7', { altKey: true, shiftKey: true });
    expect(areaOf(w).selectionStart).toBe(last?.end);
    w.unmount();
  });

  it('undo and redo are asked of the project, by the keys and by the menu of the browser', async () => {
    const w = mountEditor();
    await press(w, 'z', { ctrlKey: true });
    await press(w, 'z', { ctrlKey: true, shiftKey: true });
    await press(w, 'y', { ctrlKey: true });
    await w.get('textarea').trigger('beforeinput', { inputType: 'historyUndo' });
    await w.get('textarea').trigger('beforeinput', { inputType: 'historyRedo' });
    expect(w.emitted('undo')).toHaveLength(2);
    expect(w.emitted('redo')).toHaveLength(3);
    w.unmount();
  });

  it('says what the cursor entered, to the screen reader and to the host', async () => {
    const w = mountEditor();
    await select(w, rangeOf('person-1').end);
    expect(w.get('[role="status"]').text()).toBe('Person: Mara Voss.');
    await select(w, rangeOf('deadline-1').end);
    expect(w.emitted('announce')?.at(-1)).toEqual([T.inSuggestion('Deadline: within 30 days')]);
    exposed(w).announce('Saved.');
    await nextTick();
    expect(w.get('[role="status"]').text()).toBe('Saved.');
    w.unmount();
  });

  it('numbers the paragraphs in the gutter and puts a chip where each section starts', () => {
    const w = mountEditor();
    expect(w.attributes('data-gutter')).toBe('paragraphs');
    expect(w.findAll('.storytype-text-gutter__chip').map(chip => chip.text())).toEqual([
      '§1',
      '§2',
      '§3',
    ]);
    // 8 written paragraphs, 3 of them under a chip.
    expect(w.findAll('.storytype-text-gutter__number')).toHaveLength(5);
    w.unmount();
  });

  it('the chip of a section takes the cursor there and says so', async () => {
    const w = mountEditor();
    const second = TEXT_SECTIONS_MOCK[1];
    await w.findAll('.storytype-text-gutter__chip')[1]?.trigger('click');
    expect(areaOf(w).selectionStart).toBe(second?.target);
    expect(document.activeElement).toBe(areaOf(w));
    expect(w.emitted('section')).toEqual([[second]]);
    w.unmount();
  });

  it('has no gutter when asked', () => {
    const w = mountEditor(taggedTextEditorNoGutterMock);
    expect(w.find('.storytype-text-gutter').exists()).toBe(false);
    expect(w.classes()).not.toContain(`${P}--with-gutter`);
    w.unmount();
  });

  describe('the gutter that comes with a scroll', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    const scroll = () => document.dispatchEvent(new Event('scroll'));

    it('on-scroll: shows at the start, goes after the delay, and comes back with a scroll', async () => {
      vi.useFakeTimers();
      const w = mountEditor({ ...taggedTextEditorMock, gutterReveal: 'on-scroll' });
      // The first reveal waits for the first drawing, then for the render it asks.
      await nextTick();
      await nextTick();
      expect(w.classes()).toContain(`${P}--on-scroll`);
      expect(w.attributes('data-gutter-reveal')).toBe('on-scroll');
      expect(w.classes()).toContain(`${P}--revealed`);

      vi.advanceTimersByTime(GUTTER_HIDE_MS);
      await nextTick();
      expect(w.classes()).not.toContain(`${P}--revealed`);

      scroll();
      await nextTick();
      expect(w.classes()).toContain(`${P}--revealed`);
      w.unmount();
    });

    it('every scroll starts the wait again', async () => {
      vi.useFakeTimers();
      const w = mountEditor({
        ...taggedTextEditorMock,
        gutterReveal: 'on-scroll',
        gutterHideDelay: 500,
      });
      await nextTick();
      vi.advanceTimersByTime(400);
      scroll();
      vi.advanceTimersByTime(400);
      await nextTick();
      expect(w.classes()).toContain(`${P}--revealed`);
      vi.advanceTimersByTime(100);
      await nextTick();
      expect(w.classes()).not.toContain(`${P}--revealed`);
      w.unmount();
    });

    it('always: the gutter stays beside the text and a scroll changes nothing', async () => {
      const w = mountEditor({ ...taggedTextEditorMock, gutterReveal: 'always' });
      scroll();
      await nextTick();
      expect(w.classes()).not.toContain(`${P}--on-scroll`);
      expect(w.classes()).not.toContain(`${P}--revealed`);
      expect(w.attributes('data-gutter-reveal')).toBe('always');
      w.unmount();
    });

    it('auto: beside the text while the width is unknown or wide; without a gutter, nothing comes', async () => {
      const w = mountEditor();
      expect(w.classes()).not.toContain(`${P}--on-scroll`);
      w.unmount();
      const none = mountEditor({ ...taggedTextEditorNoGutterMock, gutterReveal: 'on-scroll' });
      scroll();
      await nextTick();
      expect(none.classes()).not.toContain(`${P}--on-scroll`);
      none.unmount();
    });

    it('stops listening when it leaves the page', async () => {
      const remove = vi.spyOn(document, 'removeEventListener');
      const w = mountEditor({ ...taggedTextEditorMock, gutterReveal: 'on-scroll' });
      w.unmount();
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
      remove.mockRestore();
    });
  });

  describe('copying with or without the markers', () => {
    /** A clipboard event as the browser makes it, with its own clipboard. */
    function clipboardEvent(type: 'copy' | 'cut' | 'paste', given: Record<string, string> = {}) {
      const written: Record<string, string> = {};
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'clipboardData', {
        value: {
          setData: (format: string, value: string) => {
            written[format] = value;
          },
          getData: (format: string) => given[format] ?? '',
        },
      });
      return { event, written };
    }

    const stretch = stretchOf(TAGGED_TEXT_SAMPLE, 'Mara Voss took the chair');

    it('copies the stretch with the tags around it, as HTML and as data too', async () => {
      const w = mountEditor();
      await select(w, stretch.start, stretch.end);
      const { event, written } = clipboardEvent('copy');
      areaOf(w).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(written['text/plain']).toBe('[Person: Mara Voss] took [Role: the chair]');
      expect(written['text/html']).toContain('<mark title="Person"');
      expect(JSON.parse(written[TAGGED_TEXT_MIME] ?? '{}').text).toBe('Mara Voss took the chair');
      w.unmount();
    });

    it('a suggestion is not decided: no brackets for it, but the data keeps it as one', async () => {
      const w = mountEditor();
      const line = stretchOf(
        TAGGED_TEXT_SAMPLE,
        'The oil is bought within 30 days by Tobias Reed.'
      );
      await select(w, line.start, line.end);
      const { event, written } = clipboardEvent('copy');
      areaOf(w).dispatchEvent(event);
      expect(written['text/plain']).toBe('The oil is bought within 30 days by Tobias Reed.');
      const data = JSON.parse(written[TAGGED_TEXT_MIME] ?? '{}');
      expect(data.ranges.map((range: { status?: string }) => range.status)).toContain('suggested');
      w.unmount();
    });

    it('without markers, the browser copies the plain text by itself', async () => {
      const w = mountEditor({ ...taggedTextEditorMock, copyMarkers: false });
      await select(w, stretch.start, stretch.end);
      const { event, written } = clipboardEvent('copy');
      areaOf(w).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(written).toEqual({});
      w.unmount();
    });

    it('only the formats the host leaves on', async () => {
      const w = mountEditor({ ...taggedTextEditorMock, copyFormats: ['html'] });
      await select(w, stretch.start, stretch.end);
      const { event, written } = clipboardEvent('copy');
      areaOf(w).dispatchEvent(event);
      expect(Object.keys(written)).toEqual(['text/plain', 'text/html']);
      expect(written['text/plain']).toBe('Mara Voss took the chair');
      w.unmount();
    });

    it('a cut copies with the markers and asks for the text without the stretch', async () => {
      const w = mountEditor();
      await select(w, stretch.start, stretch.end);
      const { event, written } = clipboardEvent('cut');
      areaOf(w).dispatchEvent(event);
      expect(written['text/plain']).toBe('[Person: Mara Voss] took [Role: the chair]');
      const asked = w.emitted('update:text')?.at(-1)?.[0];
      expect(asked).toBe(
        TAGGED_TEXT_SAMPLE.slice(0, stretch.start) + TAGGED_TEXT_SAMPLE.slice(stretch.end)
      );
      w.unmount();
    });

    it('pasting what an editor copied with data brings its text and its tags, at their place', async () => {
      const w = mountEditor();
      await select(w, 0);
      const clip = { text: 'Ada Lund', ranges: [{ id: 'x', type: 'person', start: 0, end: 8 }] };
      const { event } = clipboardEvent('paste', {
        'text/plain': '[Person: Ada Lund]',
        [TAGGED_TEXT_MIME]: JSON.stringify(clip),
      });
      areaOf(w).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(w.emitted('update:text')?.at(-1)?.[0]).toBe(`Ada Lund${TAGGED_TEXT_SAMPLE}`);
      expect(w.emitted('paste-tags')?.at(-1)?.[0]).toEqual(clip.ranges);
      w.unmount();
    });

    it("any other paste is the browser's; without data, the tags do not come back", async () => {
      const w = mountEditor({ ...taggedTextEditorMock, copyFormats: ['bracketed'] });
      await select(w, 0);
      const { event } = clipboardEvent('paste', {
        [TAGGED_TEXT_MIME]: JSON.stringify({ text: 'a', ranges: [] }),
      });
      areaOf(w).dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(w.emitted('paste-tags')).toBeUndefined();
      w.unmount();
    });
  });

  it('with the markers hidden, the tags stay but are not drawn, nor suggested', async () => {
    const w = mountEditor({ ...taggedTextEditorMock, showMarkers: false });
    expect(w.classes()).toContain(`${P}--markers-hidden`);
    await select(w, rangeOf('deadline-1').end);
    expect(w.find('[data-card="suggestion"]').exists()).toBe(false);
    expect(w.findAll(`.${P}__mirror [data-range]`).length).toBeGreaterThan(0);
    w.unmount();
  });

  it('select all goes by steps: the tag, the block that holds it, then the whole text', async () => {
    const w = mountEditor();
    const name = rangeOf('person-3');
    const block = rangeOf('decision-2');
    const selected = () => [areaOf(w).selectionStart, areaOf(w).selectionEnd];
    await select(w, name.start + 2);
    await press(w, 'a', { ctrlKey: true });
    expect(selected()).toEqual([name.start, name.end]);
    expect(w.emitted('announce')?.at(-1)?.[0]).toBe(
      'Selected: Person: Tobias Reed. Again selects more.'
    );
    await press(w, 'a', { metaKey: true });
    expect(selected()).toEqual([block.start, block.end]);
    await press(w, 'a', { ctrlKey: true });
    expect(selected()).toEqual([0, TAGGED_TEXT_SAMPLE.length]);
    w.unmount();
  });

  it('outside every tag, select all takes the whole text at once', async () => {
    const w = mountEditor();
    await select(w, 2);
    await press(w, 'a', { ctrlKey: true });
    expect([areaOf(w).selectionStart, areaOf(w).selectionEnd]).toEqual([
      0,
      TAGGED_TEXT_SAMPLE.length,
    ]);
    w.unmount();
  });

  it('the host takes the cursor to a place of the text', async () => {
    const w = mountEditor();
    exposed(w).goTo(4, 9);
    await nextTick();
    expect([areaOf(w).selectionStart, areaOf(w).selectionEnd]).toEqual([4, 9]);
    expect(document.activeElement).toBe(areaOf(w));
    expect(w.emitted('select')).toEqual([[{ start: 4, end: 9 }]]);
    w.unmount();
  });

  it('read only: the text is walked, and nothing is tagged, accepted or dismissed', async () => {
    const w = mountEditor(taggedTextEditorReadonlyMock);
    expect(w.get('textarea').attributes('readonly')).toBeDefined();
    await select(w, rangeOf('deadline-1').end);
    await press(w, 'Tab');
    await press(w, ' ', { ctrlKey: true });
    expect(w.emitted('accept')).toBeUndefined();
    expect(w.find('[role="combobox"]').exists()).toBe(false);
    w.unmount();
  });

  it('waits for the end of a composition before asking for the text', async () => {
    const w = mountEditor(taggedTextEditorEmptyMock);
    const area = w.get('textarea');
    await area.trigger('compositionstart');
    areaOf(w).value = 'a';
    await area.trigger('input');
    expect(w.emitted('update:text')).toBeUndefined();
    areaOf(w).value = 'á';
    areaOf(w).setSelectionRange(1, 1);
    await area.trigger('compositionend');
    expect(w.emitted('update:text')).toEqual([['á']]);
    w.unmount();
  });

  it('takes the document and every text in another language', async () => {
    const w = mountEditor(taggedTextEditorPortugueseMock);
    expect(w.get('textarea').attributes('aria-label')).toBe('Texto do documento');
    expect(w.get('textarea').attributes('lang')).toBe('pt-BR');
    expect(w.get('.storytype-text-gutter').attributes('aria-label')).toBe('Seções');
    await press(w, ' ', { ctrlKey: true });
    expect(w.get('.storytype-tag-picker__keys').text()).toContain('fecha');
    w.unmount();
  });

  it('an empty sheet shows how to start', () => {
    const w = mountEditor(taggedTextEditorEmptyMock);
    expect(w.get('textarea').attributes('placeholder')).toBe(T.placeholder('Ctrl+Space'));
    expect(w.find('.storytype-text-gutter__number').exists()).toBe(false);
    w.unmount();
  });

  it('the mock data has the shape of the component', () => {
    const { props, models } = generateMockData();
    expect(models.text).toBe(props.text);
  });
});
