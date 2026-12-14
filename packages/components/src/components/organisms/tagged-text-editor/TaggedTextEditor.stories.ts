import type { Meta, StoryObj } from '@storybook/vue3';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';
import { ref } from 'vue';
import { responsive } from '../../../../.storybook/responsive';
import { useTaggedText } from '../../../composables/use-tagged-text';
import type { TaggedRange } from '../../../utils/tagged-text';
import { TAGGED_TEXT_MIME } from '../../../utils/tagged-text-copy';
import ToggleSwitch from '../../atoms/toggle-switch/ToggleSwitch.vue';
import DocumentSheet from '../../templates/document-sheet/DocumentSheet.vue';
import {
  generateMockData,
  stretchOf,
  TAGGED_RANGES_MOCK,
  TAGGED_TEXT_SAMPLE,
  TEXT_SECTIONS_MOCK,
  taggedTextEditorEmptyMock,
  taggedTextEditorLinesMock,
  taggedTextEditorNoGutterMock,
  taggedTextEditorPortugueseMock,
  taggedTextEditorReadonlyMock,
} from './TaggedTextEditor.mock';
import type {
  TagChoice,
  TaggedTextEditorExposed,
  TaggedTextEditorProps,
} from './TaggedTextEditor.types';
import TaggedTextEditor from './TaggedTextEditor.vue';

const P = 'storytype-tagged-text-editor';

/** What the stories ask of the host, besides the properties of the editor. */
interface HostOptions {
  /** The host takes a text or not. Default: it takes every text. */
  readonly accepts?: (text: string) => boolean;
  /** The editor goes on the sheet of a document. */
  readonly onSheet?: boolean;
}

/**
 * The editor with a host that keeps the state, as a project would: the text,
 * the ranges and the undo history are in `useTaggedText`, and each event of
 * the editor is answered there.
 */
const renderEditor = (args: TaggedTextEditorProps, host: HostOptions = {}) => ({
  components: { TaggedTextEditor, DocumentSheet },
  setup() {
    const state = useTaggedText(
      { text: args.text, ranges: args.ranges ?? [] },
      // A name may be tagged inside a paragraph tagged as a whole.
      { mayOverlap: (added, existing) => added.type === 'decision' || existing.type === 'decision' }
    );
    const editor = ref<TaggedTextEditorExposed | null>(null);
    const accepts = host.accepts ?? (() => true);

    const onEdit = (edit: Parameters<typeof state.applyEdit>[0], asked: string) => {
      if (accepts(asked)) state.applyEdit(edit);
    };
    const onTag = (choice: TagChoice) => {
      if (choice.rangeId !== null) state.retag(choice.rangeId, choice.option);
      else if (choice.end > choice.start) state.tag(choice, choice.option);
      else editor.value?.openPicker('Select the stretch to tag first.');
    };

    return {
      args,
      editor,
      text: state.text,
      ranges: state.ranges,
      onEdit,
      onTag,
      onPasteTags: (pasted: readonly TaggedRange[]) => state.addPasted(pasted),
      onAccept: (range: TaggedRange) => state.accept(range.id),
      onDismiss: (range: TaggedRange) => state.remove(range.id),
      undo: state.undo,
      redo: state.redo,
      onSheet: host.onSheet === true,
    };
  },
  template: `<component :is="onSheet ? 'DocumentSheet' : 'div'">
    <TaggedTextEditor
      ref="editor"
      v-bind="args"
      :text="text"
      :ranges="ranges"
      @edit="onEdit"
      @tag="onTag"
      @accept="onAccept"
      @dismiss="onDismiss"
      @paste-tags="onPasteTags"
      @undo="undo"
      @redo="redo"
    />
  </component>`,
});

/**
 * TaggedTextEditor — the area in which a document is typed, with stretches of
 * it tagged.
 *
 * Objective: write a document straight through, without leaving the keyboard,
 * and say what each part of it is. The text is in a plain typing area; a layer
 * behind it draws the tags and the suggestions; the tag box opens at the
 * cursor and the gutter numbers the paragraphs and shows where each section
 * starts. The editor knows no domain: it gets the text and the ranges, and
 * says what the person did. The project keeps the state.
 */
const meta: Meta<typeof TaggedTextEditor> = {
  title: '03 - Organisms/TaggedTextEditor',
  component: TaggedTextEditor,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The text and the ranges come by property (`text`, `ranges`, with start and end in ' +
          'characters) and the editor emits what the person did: `update:text` and `edit`, ' +
          '`select`, `tag`, `accept`, `dismiss`, `undo`, `redo` and `section`. A text the host ' +
          'does not take goes back to what it was. How each type of tag is drawn comes from ' +
          'outside, in `tagStyles` (colour, line, and stretch or block with a chip), and never ' +
          'rests on colour alone: a marked tag has a full line and a fill, a suggestion is ' +
          'dotted and unfilled. The gutter at the left (`gutter`: paragraphs, lines or none) ' +
          'numbers the text and starts each section; `gutterReveal` says when it shows: ' +
          '`always` beside the text, or `on-scroll`, where the text takes the whole width and a ' +
          'scroll brings the gutter in, pushing the text with it without breaking its lines, ' +
          'until `gutterHideDelay` passes. `auto`, the default, is `on-scroll` on a narrow ' +
          'editor. Select all goes by steps: the tag, the block that holds it, then the text. ' +
          'Two controls apart: `showMarkers` draws the tags or lets the text read ' +
          'clean, and `copyMarkers` makes a copy take them along, in the formats of ' +
          '`copyFormats` (bracketed, HTML, data to paste back as tags with `paste-tags`). ' +
          'In these stories the state is kept by `useTaggedText`.',
      },
    },
  },
  args: {
    ...generateMockData().props,
    'onUpdate:text': fn(),
    onEdit: fn(),
    onSelect: fn(),
    onTag: fn(),
    onAccept: fn(),
    onDismiss: fn(),
    onUndo: fn(),
    onRedo: fn(),
    onSection: fn(),
    onAnnounce: fn(),
  },
  render: args => renderEditor(args),
} satisfies Meta<typeof TaggedTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

const areaOf = (root: HTMLElement): HTMLTextAreaElement => {
  const area = root.querySelector('textarea');
  if (!area) throw new Error('No typing area');
  return area;
};

const drawnOf = (root: HTMLElement, id: string): HTMLElement => {
  const drawn = root.querySelector<HTMLElement>(`.${P}__mirror [data-range="${id}"]`);
  if (!drawn) throw new Error(`Range ${id} is not drawn`);
  return drawn;
};

const chipsOf = (root: HTMLElement): HTMLButtonElement[] =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.storytype-text-gutter__chip'));

const rangeOf = (id: string): TaggedRange => {
  const range = TAGGED_RANGES_MOCK.find(r => r.id === id);
  if (!range) throw new Error(`No range ${id}`);
  return range;
};

/** Puts the cursor (or a selection) in the area, as the keyboard or the mouse would. */
async function select(root: HTMLElement, start: number, end: number = start) {
  const area = areaOf(root);
  area.focus();
  area.setSelectionRange(start, end);
  await fireEvent.keyUp(area);
}

const OPEN_PICKER = '{Control>} {/Control}';

/** The minutes with marked tags, suggestions, two blocks and the gutter by paragraph. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(areaOf(canvasElement).value).toBe(TAGGED_TEXT_SAMPLE);
    // Never colour alone: the line of a marked tag is full, dashed or wavy; a suggestion is dotted.
    await expect(drawnOf(canvasElement, 'person-1').className).toContain(`${P}__tag--solid`);
    await expect(drawnOf(canvasElement, 'role-1').className).toContain(`${P}__tag--dashed`);
    await expect(drawnOf(canvasElement, 'deadline-1').className).toContain(`${P}__tag--suggested`);
    await expect(getComputedStyle(drawnOf(canvasElement, 'deadline-1')).textDecorationStyle).toBe(
      'dotted'
    );
    await waitFor(() =>
      expect(canvasElement.querySelectorAll(`.${P}__block-chip`)).toHaveLength(2)
    );
    await expect(chipsOf(canvasElement).map(chip => chip.textContent?.trim())).toEqual([
      '§1',
      '§2',
      '§3',
    ]);
  },
};

/** The drawing behind the area breaks the lines where the area does: same box, same font. */
export const Aligned: Story = {
  play: async ({ canvasElement }) => {
    const area = areaOf(canvasElement);
    const mirror = canvasElement.querySelector(`.${P}__mirror`) as HTMLElement;
    const [a, m] = [area.getBoundingClientRect(), mirror.getBoundingClientRect()];
    await expect([a.left, a.top, a.width, a.height].map(Math.round)).toEqual(
      [m.left, m.top, m.width, m.height].map(Math.round)
    );
    await expect(getComputedStyle(area).font).toBe(getComputedStyle(mirror).font);
    // The text fits: the area does not scroll by itself, the page does.
    await expect(area.scrollHeight).toBeLessThanOrEqual(area.clientHeight + 1);
    // Each chip sits beside the first line of its section.
    const chip = chipsOf(canvasElement)[1] as HTMLElement;
    const title = Array.from(canvasElement.querySelectorAll<HTMLElement>(`.${P}__anchor`)).find(
      anchor => anchor.dataset.anchor === `gutter:${TEXT_SECTIONS_MOCK[1]?.position}`
    ) as HTMLElement;
    const middle = (box: DOMRect) => box.top + box.height / 2;
    await waitFor(() =>
      expect(
        Math.abs(middle(chip.getBoundingClientRect()) - middle(title.getBoundingClientRect()))
      ).toBeLessThan(2)
    );
  },
};

/** Typing asks the host for the text, and the tags after the cursor move along. */
export const Typing: Story = {
  play: async ({ canvasElement, args }) => {
    const before = drawnOf(canvasElement, 'person-1').dataset.start;
    await select(canvasElement, 0);
    await userEvent.keyboard('Draft: ');
    await expect(args['onUpdate:text']).toHaveBeenLastCalledWith(`Draft: ${TAGGED_TEXT_SAMPLE}`);
    await waitFor(() =>
      expect(drawnOf(canvasElement, 'person-1').dataset.start).toBe(String(Number(before) + 7))
    );
    await expect(drawnOf(canvasElement, 'person-1').textContent).toBe('Mara Voss');
    await expect(areaOf(canvasElement).selectionStart).toBe(7);
  },
};

/** With a selection, the key opens the tag box at the cursor; the choice marks the stretch. */
export const Tagging: Story = {
  play: async ({ canvasElement, args }) => {
    const stretch = stretchOf(TAGGED_TEXT_SAMPLE, 'The Lantern Keepers of the North Pier');
    await select(canvasElement, stretch.start, stretch.end);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-card="selection"]')).not.toBeNull()
    );
    await userEvent.keyboard(OPEN_PICKER);
    const field = await waitFor(() => {
      const combobox = canvasElement.querySelector<HTMLInputElement>('[role="combobox"]');
      if (!combobox) throw new Error('The tag box did not open');
      return combobox;
    });
    await waitFor(() => expect(document.activeElement).toBe(field));
    // Where the tag will go stays marked while the box has the focus.
    await expect(canvasElement.querySelector(`.${P}__target`)?.textContent).toBe(
      'The Lantern Keepers of the North Pier'
    );
    await userEvent.keyboard('pla{Enter}');
    await expect(args.onTag).toHaveBeenCalledWith({
      option: 'place',
      start: stretch.start,
      end: stretch.end,
      rangeId: null,
    });
    await waitFor(() => expect(canvasElement.querySelector('[role="combobox"]')).toBeNull());
    await expect(document.activeElement).toBe(areaOf(canvasElement));
    const tagged = Array.from(
      canvasElement.querySelectorAll<HTMLElement>(`.${P}__tag--dashed`)
    ).map(tag => tag.textContent);
    await expect(tagged).toContain('The Lantern Keepers of the North Pier');
  },
};

/** Esc closes the tag box without choosing, and the cursor is back in the text. */
export const ClosingTheBox: Story = {
  name: 'Closing the box',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, 4, 9);
    await userEvent.keyboard(OPEN_PICKER);
    await waitFor(() => expect(canvasElement.querySelector('[role="combobox"]')).not.toBeNull());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvasElement.querySelector('[role="combobox"]')).toBeNull());
    await expect(args.onTag).not.toHaveBeenCalled();
    await expect(document.activeElement).toBe(areaOf(canvasElement));
    await expect([
      areaOf(canvasElement).selectionStart,
      areaOf(canvasElement).selectionEnd,
    ]).toEqual([4, 9]);
  },
};

/** The choice did not hold: the host opens the box again and says why. */
export const Warning: Story = {
  play: async ({ canvasElement }) => {
    await select(canvasElement, 4);
    await userEvent.keyboard(OPEN_PICKER);
    await waitFor(() => expect(canvasElement.querySelector('[role="combobox"]')).not.toBeNull());
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvasElement.querySelector('.storytype-tag-picker__warning')?.textContent).toBe(
        'Select the stretch to tag first.'
      )
    );
  },
};

/** On a suggestion a card says what the keys do; Tab marks it. */
export const AcceptingASuggestion: Story = {
  name: 'Accepting a suggestion',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, rangeOf('deadline-1').end);
    const card = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('[data-card="suggestion"]');
      if (!found) throw new Error('No card for the suggestion');
      return found;
    });
    await expect(card.textContent).toContain('Deadline');
    await expect(args.onAnnounce).toHaveBeenLastCalledWith(
      'Suggestion: Deadline: within 30 days. Tab marks; Esc dismisses.'
    );
    await userEvent.keyboard('{Tab}');
    await expect(args.onAccept).toHaveBeenCalledWith(rangeOf('deadline-1'));
    await waitFor(() =>
      expect(drawnOf(canvasElement, 'deadline-1').className).toContain(`${P}__tag--wavy`)
    );
    await expect(document.activeElement).toBe(areaOf(canvasElement));
  },
};

/** Esc on a suggestion dismisses it: the stretch is plain text again. */
export const DismissingASuggestion: Story = {
  name: 'Dismissing a suggestion',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, rangeOf('person-3').end);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-card="suggestion"]')).not.toBeNull()
    );
    await userEvent.keyboard('{Escape}');
    await expect(args.onDismiss).toHaveBeenCalledWith(rangeOf('person-3'));
    await waitFor(() =>
      expect(canvasElement.querySelector(`.${P}__mirror [data-range="person-3"]`)).toBeNull()
    );
  },
};

/** The key of the next suggestion walks them, going around at the end. */
export const WalkingTheSuggestions: Story = {
  name: 'Walking the suggestions',
  play: async ({ canvasElement }) => {
    await select(canvasElement, 0);
    await userEvent.keyboard('{Alt>}{F7}{/Alt}');
    await expect(areaOf(canvasElement).selectionStart).toBe(rangeOf('decision-2').end);
    await userEvent.keyboard('{Alt>}{F7}{/Alt}');
    await expect(areaOf(canvasElement).selectionStart).toBe(rangeOf('deadline-1').end);
  },
};

/** Undo and redo are asked of the host, which keeps the history. */
export const UndoAndRedo: Story = {
  name: 'Undo and redo',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, 0);
    await userEvent.keyboard('Draft: ');
    await userEvent.keyboard('{Control>}z{/Control}');
    await expect(args.onUndo).toHaveBeenCalled();
    await waitFor(() => expect(areaOf(canvasElement).value).toBe(TAGGED_TEXT_SAMPLE));
    await userEvent.keyboard('{Control>}y{/Control}');
    await expect(args.onRedo).toHaveBeenCalled();
    await waitFor(() => expect(areaOf(canvasElement).value).toBe(`Draft: ${TAGGED_TEXT_SAMPLE}`));
  },
};

/** The host does not take a text with `#`: what was typed goes back to what it was. */
export const Refused: Story = {
  render: args => renderEditor(args, { accepts: text => !text.includes('#') }),
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, 0);
    await userEvent.keyboard('a#');
    await expect(args['onUpdate:text']).toHaveBeenLastCalledWith(`a#${TAGGED_TEXT_SAMPLE}`);
    await waitFor(() => expect(areaOf(canvasElement).value).toBe(`a${TAGGED_TEXT_SAMPLE}`));
    await expect(areaOf(canvasElement).selectionStart).toBe(1);
  },
};

/** The chip of a section takes the cursor to it. */
export const Sections: Story = {
  play: async ({ canvasElement, args }) => {
    const second = chipsOf(canvasElement)[1];
    if (!second) throw new Error('No second chip');
    await userEvent.click(second);
    await expect(args.onSection).toHaveBeenCalledWith(TEXT_SECTIONS_MOCK[1]);
    await expect(areaOf(canvasElement).selectionStart).toBe(TEXT_SECTIONS_MOCK[1]?.target);
    await expect(document.activeElement).toBe(areaOf(canvasElement));
  },
};

/** Numbered by line, as the text breaks at this width. */
export const Lines: Story = {
  args: { ...taggedTextEditorLinesMock },
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll('.storytype-text-gutter__number').length
      ).toBeGreaterThanOrEqual(11)
    );
    await expect(chipsOf(canvasElement)).toHaveLength(3);
  },
};

/** With no gutter: the text takes the whole width. */
export const NoGutter: Story = {
  name: 'No gutter',
  args: { ...taggedTextEditorNoGutterMock },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.storytype-text-gutter')).toBeNull();
  },
};

/**
 * Gutter on scroll — the text takes the whole width. A scroll brings the
 * gutter in from the left and pushes the text with it, as one piece (no line
 * breaks again; its end goes past the right edge), with the names of the
 * blocks at the right edge. After `gutterHideDelay` without scrolling, the
 * gutter slides away to the left. A block names itself while the cursor is in
 * it. `auto` (the default) does this on a narrow editor.
 */
export const GutterOnScroll: Story = {
  name: 'Gutter on scroll',
  args: { gutterReveal: 'on-scroll', gutterHideDelay: 600 },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>(`.${P}`);
    if (!root) throw new Error('No editor');
    const area = areaOf(canvasElement);
    const height = area.offsetHeight;
    await expect(root).toHaveClass(`${P}--on-scroll`);
    // It shows at the first drawing, and goes.
    await waitFor(() => expect(root).not.toHaveClass(`${P}--revealed`), { timeout: 2000 });
    // A scroll brings it back; the text moves with it and keeps its lines.
    document.dispatchEvent(new Event('scroll'));
    await waitFor(() => expect(root).toHaveClass(`${P}--revealed`));
    await expect(area.offsetHeight).toBe(height);
    await waitFor(() => expect(root).not.toHaveClass(`${P}--revealed`), { timeout: 2000 });
    // With the gutter away, the block the cursor is in still names itself.
    await select(canvasElement, rangeOf('decision-1').start + 3);
    await waitFor(() =>
      expect(root.querySelector('[data-range="decision-1"]')).toHaveClass(`${P}__block--current`)
    );
  },
};

/**
 * Select all, by steps — with the cursor in a tag, Ctrl+A (Cmd+A) selects the
 * tag; again, the block that holds it; only then the whole text. Outside every
 * tag it selects all at once, as always.
 */
export const SelectAllBySteps: Story = {
  name: 'Select all by steps',
  play: async ({ canvasElement }) => {
    const area = areaOf(canvasElement);
    const name = rangeOf('person-3');
    const block = rangeOf('decision-2');
    const selected = () => [area.selectionStart, area.selectionEnd];
    await select(canvasElement, name.start + 2);
    await userEvent.keyboard('{Control>}a{/Control}');
    await expect(selected()).toEqual([name.start, name.end]);
    await userEvent.keyboard('{Control>}a{/Control}');
    await expect(selected()).toEqual([block.start, block.end]);
    await userEvent.keyboard('{Control>}a{/Control}');
    await expect(selected()).toEqual([0, TAGGED_TEXT_SAMPLE.length]);
    // Back in the name, for whoever opens the story to try it.
    await select(canvasElement, name.start + 2);
  },
};

/** A clipboard event as the browser makes it; what the editor writes stays in `written`. */
function clipboardEvent(type: 'copy' | 'paste', given: Record<string, string> = {}) {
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

/**
 * Copy and markers — two controls apart, kept by the host (here, two
 * switches above the text). "Show the tags" draws the tags or lets the text
 * read clean. "Copy with the tags" makes a copy take them along, in the
 * formats of `copyFormats`: `[Person: Mara Voss]` as plain text, the drawing as
 * HTML, and the data another editor pastes back as tags; without it, only the
 * plain text goes.
 */
export const CopyAndMarkers: Story = {
  name: 'Copy and markers',
  render: args => ({
    components: { TaggedTextEditor, ToggleSwitch },
    setup: () => {
      const state = useTaggedText(
        { text: args.text, ranges: args.ranges ?? [] },
        {
          mayOverlap: (added, existing) =>
            added.type === 'decision' || existing.type === 'decision',
        }
      );
      return {
        args,
        state,
        text: state.text,
        ranges: state.ranges,
        show: ref(true),
        copyWith: ref(true),
      };
    },
    template: `<div>
      <div style="display: flex; gap: 24px; margin-bottom: 16px">
        <ToggleSwitch v-model="show" label="Show the tags" />
        <ToggleSwitch v-model="copyWith" label="Copy with the tags" />
      </div>
      <TaggedTextEditor
        v-bind="args"
        :text="text"
        :ranges="ranges"
        :show-markers="show"
        :copy-markers="copyWith"
        @edit="(edit) => state.applyEdit(edit)"
        @paste-tags="(pasted) => state.addPasted(pasted)"
      />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector<HTMLElement>(`.${P}`);
    if (!root) throw new Error('No editor');
    const area = areaOf(canvasElement);
    const stretch = stretchOf(TAGGED_TEXT_SAMPLE, 'Mara Voss took the chair');

    // The screen: the tags go away and come back; they are still there.
    await userEvent.click(within(canvasElement).getByRole('switch', { name: 'Show the tags' }));
    await expect(root).toHaveClass(`${P}--markers-hidden`);
    await expect(getComputedStyle(drawnOf(canvasElement, 'person-1')).backgroundColor).toBe(
      'rgba(0, 0, 0, 0)'
    );
    await userEvent.click(within(canvasElement).getByRole('switch', { name: 'Show the tags' }));
    await expect(root).not.toHaveClass(`${P}--markers-hidden`);

    // The copy, apart from the screen: with the tags, then without.
    await select(canvasElement, stretch.start, stretch.end);
    const withTags = clipboardEvent('copy');
    area.dispatchEvent(withTags.event);
    await expect(withTags.written['text/plain']).toBe('[Person: Mara Voss] took [Role: the chair]');
    await expect(withTags.written['text/html']).toContain('<mark');

    await userEvent.click(
      within(canvasElement).getByRole('switch', { name: 'Copy with the tags' })
    );
    await select(canvasElement, stretch.start, stretch.end);
    const plain = clipboardEvent('copy');
    area.dispatchEvent(plain.event);
    await expect(plain.event.defaultPrevented).toBe(false);

    // What was copied with the tags pastes back with them, at the start of the text.
    await select(canvasElement, 0);
    const paste = clipboardEvent('paste', {
      'text/plain': withTags.written['text/plain'] ?? '',
      [TAGGED_TEXT_MIME]: withTags.written[TAGGED_TEXT_MIME] ?? '',
    });
    area.dispatchEvent(paste.event);
    await waitFor(() => expect(area.value.startsWith('Mara Voss took the chair')).toBe(true));
    // Its two tags came along, with new ids, over the pasted stretch.
    const known = new Set(TAGGED_RANGES_MOCK.map(range => range.id));
    await waitFor(() => {
      const pasted = Array.from(
        canvasElement.querySelectorAll<HTMLElement>(`.${P}__mirror [data-range]`)
      ).filter(element => !known.has(element.dataset.range ?? ''));
      expect(pasted.map(element => element.textContent)).toEqual(['Mara Voss', 'the chair']);
    });
  },
};

/** Read only: the text is walked and read, and nothing is tagged, accepted or changed. */
export const Readonly: Story = {
  name: 'Read only',
  args: { ...taggedTextEditorReadonlyMock },
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, rangeOf('deadline-1').end);
    await userEvent.keyboard('x');
    await userEvent.keyboard(OPEN_PICKER);
    await expect(areaOf(canvasElement).value).toBe(TAGGED_TEXT_SAMPLE);
    await expect(args['onUpdate:text']).not.toHaveBeenCalled();
    await expect(canvasElement.querySelector('[role="combobox"]')).toBeNull();
  },
};

/** A sheet still blank says how to start. */
export const Empty: Story = {
  args: { ...taggedTextEditorEmptyMock },
  play: async ({ canvasElement, args }) => {
    await expect(areaOf(canvasElement).placeholder).toBe(
      'Start typing. Ctrl+Space opens the tag box.'
    );
    await userEvent.click(areaOf(canvasElement));
    await userEvent.keyboard('Minutes');
    await expect(args['onUpdate:text']).toHaveBeenLastCalledWith('Minutes');
    await waitFor(() =>
      expect(canvasElement.querySelector('.storytype-text-gutter__number')?.textContent).toBe('1')
    );
  },
};

/** The document, the types and every text in Brazilian Portuguese. */
export const Portuguese: Story = {
  args: { ...taggedTextEditorPortugueseMock },
  play: async ({ canvasElement }) => {
    await expect(areaOf(canvasElement).getAttribute('aria-label')).toBe('Texto do documento');
    await expect(
      canvasElement.querySelector('.storytype-text-gutter')?.getAttribute('aria-label')
    ).toBe('Seções');
    await select(canvasElement, 4, 9);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-card="selection"]')?.textContent).toContain(
        'marca o trecho'
      )
    );
  },
};

/**
 * Custom properties — the font, the size, the line height and the colours come
 * from the `--storytype-tagged-text-editor-…` properties of an ancestor; the
 * colour of each tag comes from `tagStyles`.
 */
export const CustomProperties: Story = {
  name: 'Custom properties',
  decorators: [
    () => ({
      template:
        '<div style="--storytype-tagged-text-editor-font:Georgia, serif;' +
        '--storytype-tagged-text-editor-size:18px;' +
        '--storytype-tagged-text-editor-line-height:2;' +
        '--storytype-tagged-text-editor-text:#2b2118;' +
        '--storytype-tagged-text-editor-gutter-gap:28px"><story /></div>',
    }),
  ],
  play: async ({ canvasElement }) => {
    const area = areaOf(canvasElement);
    const mirror = canvasElement.querySelector(`.${P}__mirror`) as HTMLElement;
    await expect(getComputedStyle(area).fontSize).toBe('18px');
    await expect(getComputedStyle(mirror).lineHeight).toBe('36px');
    await expect(getComputedStyle(mirror).color).toBe('rgb(43, 33, 24)');
  },
};

/**
 * On the sheet — the whole writing screen: the sheet of the document on its
 * desk, the editor on it, the gutter at the left and the tag box at the
 * cursor, with made-up minutes.
 */
export const OnTheSheet: Story = {
  name: 'On the sheet',
  parameters: { layout: 'fullscreen' },
  render: args => renderEditor(args, { onSheet: true }),
  play: async ({ canvasElement }) => {
    const sheet = canvasElement.querySelector('.storytype-document-sheet__sheet') as HTMLElement;
    await expect(sheet.contains(areaOf(canvasElement))).toBe(true);
    await expect(chipsOf(canvasElement)).toHaveLength(3);
    const stretch = stretchOf(TAGGED_TEXT_SAMPLE, 'the north lantern');
    await select(canvasElement, stretch.start, stretch.end);
    await userEvent.keyboard(OPEN_PICKER);
    const box = await waitFor(() => {
      const found = canvasElement.querySelector<HTMLElement>('.storytype-tag-picker');
      if (!found) throw new Error('The tag box did not open');
      return found;
    });
    await expect(sheet.contains(box)).toBe(true);
    // The box opens under the line of the stretch it will tag.
    const target = canvasElement.querySelector(`.${P}__target`) as HTMLElement;
    await waitFor(() =>
      expect(box.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        target.getBoundingClientRect().bottom - 1
      )
    );
  },
};

/**
 * Responsive — the editor at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard).
 */
const sideBySide = responsive(args => renderEditor(args as TaggedTextEditorProps));

export const Responsive: Story = {
  ...sideBySide,
  parameters: {
    ...sideBySide.parameters,
    a11y: {
      config: {
        rules: [
          /**
           * An artefact of this story, not a debt: it draws the same text three
           * times on one page, so the list of sections shows three times with
           * the same name. On a real page there is one text and one list. Only
           * this rule is off, and only here.
           */
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
};
