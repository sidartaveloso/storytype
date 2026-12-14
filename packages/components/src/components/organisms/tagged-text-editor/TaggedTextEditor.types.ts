import type { KeyboardShortcut, ShortcutKeyNames } from '../../../utils/keyboard-shortcut';
import { SHORTCUT_KEY_NAMES, SHORTCUT_KEY_NAMES_PT_BR } from '../../../utils/keyboard-shortcut';
import type { TaggedRange, TextEdit, TextSection, TextSpan } from '../../../utils/tagged-text';
import type { TaggedCopyFormat } from '../../../utils/tagged-text-copy/tagged-text-copy.types';
import type { TagPickerLabels, TagPickerOption } from '../../molecules/tag-picker/TagPicker.types';
import { TAG_PICKER_LABELS_PT_BR } from '../../molecules/tag-picker/TagPicker.types';
import type {
  TextGutterLabels,
  TextGutterNumbering,
} from '../../molecules/text-gutter/TextGutter.types';
import { TEXT_GUTTER_LABELS_PT_BR } from '../../molecules/text-gutter/TextGutter.types';

/**
 * TaggedTextEditor — the area in which a document is typed straight through,
 * without leaving the keyboard, with stretches of it tagged. The text lives in
 * a plain typing area, which the screen reader and the spell checker already
 * know; behind it, a layer draws what the project recognises: the tagged
 * stretches and the suggestions. The tag box opens at the cursor.
 *
 * It knows no domain. It gets plain data (the text, the ranges with start and
 * end in characters, a type and a label) and says what the person did; the
 * project keeps the state. A text the project does not take goes back to what
 * it was.
 */
export interface TaggedTextEditorType {
  models: TaggedTextEditorModels;
  props: TaggedTextEditorProps;
  emits: TaggedTextEditorEmits;
}

export interface TaggedTextEditorModels {
  /** The text. The editor never changes it by itself: it asks, by `update:text`. */
  text: string;
}

/** How the line that marks a stretch is drawn. */
export type TagStroke = 'solid' | 'dashed' | 'wavy';

/**
 * `inline`: the stretch itself is marked, as with a name or a date. `block`:
 * the lines the range takes are marked as one block, with a bar at the left
 * and a chip that names it, as with a whole paragraph.
 */
export type TagShape = 'inline' | 'block';

/**
 * How one type of tag is drawn. The drawing never rests on colour alone: a
 * marked tag has a full line (`stroke`), and a suggestion is always dotted and
 * unfilled, whatever its type.
 */
export interface TagStyle {
  /** The colour of the line and of the chip, in any CSS colour format. */
  readonly color: string;
  /** What fills the marked stretch. Default: a faint tint of `color`. */
  readonly background?: string;
  /** The line of a marked tag. Default `solid`. */
  readonly stroke?: TagStroke;
  /** Default `inline`. */
  readonly shape?: TagShape;
  /** The name of the type, for the chip and for the screen reader. Default: the type itself. */
  readonly label?: string;
}

/** The drawing of each type of tag, by the `type` of the range. */
export type TagStyleMap = Readonly<Record<string, TagStyle>>;

/** How a range of a type that is not on the map is drawn. */
export const DEFAULT_TAG_STYLE: TagStyle = { color: '#2c3f91' };

/** The shortcuts of the editor. The first of each list is the one the screen shows. */
export interface EditorShortcuts {
  readonly openPicker: readonly KeyboardShortcut[];
  readonly nextSuggestion: readonly KeyboardShortcut[];
  readonly previousSuggestion: readonly KeyboardShortcut[];
  readonly undo: readonly KeyboardShortcut[];
  readonly redo: readonly KeyboardShortcut[];
  /**
   * Select all, by steps: the tag the cursor is in, then the tag that holds
   * it, and only then the whole text (`widerSelection`).
   */
  readonly selectAll: readonly KeyboardShortcut[];
}

/**
 * `Ctrl+Space` is the usual one; `Ctrl+.` is the same command where the system
 * keeps `Ctrl+Space` for itself (the keyboard switch of macOS, the input
 * method editor of Windows). `Alt+F7` is the "next error" of word processors.
 */
export const DEFAULT_EDITOR_SHORTCUTS: EditorShortcuts = {
  openPicker: ['Control+Space', 'Control+.'],
  nextSuggestion: ['Alt+F7'],
  previousSuggestion: ['Alt+Shift+F7'],
  undo: ['Control+z', 'Meta+z'],
  redo: ['Control+y', 'Control+Shift+z', 'Shift+Meta+z'],
  selectAll: ['Control+a', 'Meta+a'],
};

/** The texts of the editor. All of them default to English (`TAGGED_TEXT_EDITOR_LABELS`). */
export interface TaggedTextEditorLabels {
  /** Accessible name of the typing area. */
  editor: string;
  /** What the empty area shows, from the key that opens the tag box. */
  placeholder: (openKey: string) => string;
  /** What the screen reader hears about the area, once. */
  help: (openKey: string) => string;
  /** After the key, in the card that shows with a selection: "tags the selection". */
  tagSelection: string;
  /** After `Tab`, in the card of a suggestion. */
  accept: string;
  /** After `Esc`, in the card of a suggestion. */
  dismiss: string;
  /** Said when the cursor enters a marked stretch. */
  inTag: (what: string) => string;
  /** Said when the cursor enters a suggestion. */
  inSuggestion: (what: string) => string;
  /** Said when select all takes a whole tag, before the whole text. */
  selectedTag: (what: string) => string;
  /** How the parts of a shortcut are shown. */
  keyNames: ShortcutKeyNames;
  /** The texts of the tag box. */
  picker: Partial<TagPickerLabels>;
  /** The texts of the gutter. */
  gutter: Partial<TextGutterLabels>;
}

export const TAGGED_TEXT_EDITOR_LABELS: TaggedTextEditorLabels = {
  editor: 'Document text',
  placeholder: openKey => `Start typing. ${openKey} opens the tag box.`,
  help: openKey =>
    `${openKey} opens the tag box. On a suggestion, Tab marks it and Esc dismisses it.`,
  tagSelection: 'tags the selection',
  accept: 'marks',
  dismiss: 'dismisses',
  inTag: what => `${what}.`,
  inSuggestion: what => `Suggestion: ${what}. Tab marks; Esc dismisses.`,
  selectedTag: what => `Selected: ${what}. Again selects more.`,
  keyNames: SHORTCUT_KEY_NAMES,
  picker: {},
  gutter: {},
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const TAGGED_TEXT_EDITOR_LABELS_PT_BR: TaggedTextEditorLabels = {
  editor: 'Texto do documento',
  placeholder: openKey => `Comece a digitar. ${openKey} abre a caixa de tag.`,
  help: openKey => `${openKey} abre a caixa de tag. Numa sugestão, Tab marca e Esc recusa.`,
  tagSelection: 'marca o trecho',
  accept: 'marca',
  dismiss: 'recusa',
  inTag: what => `${what}.`,
  inSuggestion: what => `Sugestão: ${what}. Tab marca; Esc recusa.`,
  selectedTag: what => `Selecionado: ${what}. De novo seleciona mais.`,
  keyNames: SHORTCUT_KEY_NAMES_PT_BR,
  picker: TAG_PICKER_LABELS_PT_BR,
  gutter: TEXT_GUTTER_LABELS_PT_BR,
};

/** What the gutter shows. `none` takes it away. */
export type EditorGutter = 'none' | TextGutterNumbering;

/** When the gutter shows: see `gutterReveal`. */
export type GutterReveal = 'auto' | 'always' | 'on-scroll';

/** Under this width (px) the editor, in `gutterReveal: 'auto'`, hides the gutter until a scroll. */
export const COMPACT_EDITOR_WIDTH = 600;

/** How long (ms) the gutter stays after the last scroll: the same time the chrome of the image viewer waits. */
export const GUTTER_HIDE_MS = 2000;

export interface TaggedTextEditorProps extends TaggedTextEditorModels {
  /** The tagged stretches and the suggestions, with start and end in characters. */
  ranges?: readonly TaggedRange[];
  /** The drawing of each type of tag. A type that is not here takes `DEFAULT_TAG_STYLE`. */
  tagStyles?: TagStyleMap;
  /** What the tag box offers. With none, the box does not open. */
  tagOptions?: readonly TagPickerOption[];
  /** The gutter at the left of the text. Default `paragraphs`. */
  gutter?: EditorGutter;
  /**
   * When the gutter and the names of the blocks show. `always`: all the time,
   * beside the text. `on-scroll`: the text takes the whole width; a scroll
   * slides the gutter over its left margin, with the names of the blocks, and
   * after `gutterHideDelay` without scrolling they slide away to the left. The
   * text never breaks again for it. A block also names itself while the cursor
   * is in it, and the gutter stays while one of its chips has the focus.
   * `auto`: `on-scroll` when the editor is narrower than
   * `COMPACT_EDITOR_WIDTH`, `always` otherwise. Default `auto`.
   */
  gutterReveal?: GutterReveal;
  /** How long (ms) the gutter stays after the last scroll, in `on-scroll`. Default `GUTTER_HIDE_MS`. */
  gutterHideDelay?: number;
  /**
   * Copying (or cutting) takes the markers of the tags along, in the formats
   * of `copyFormats`. `false`: only the plain text. Default `true`.
   */
  copyMarkers?: boolean;
  /**
   * The formats that go with the markers: `bracketed` (`[Person: Mara Voss]`,
   * as the plain text), `html` (the drawing of each type) and `data` (for
   * another tagged text editor). With `data`, pasting what such an editor
   * copied brings its tags back (`paste-tags`). Default: all of them
   * (`TAGGED_COPY_FORMATS`).
   */
  copyFormats?: readonly TaggedCopyFormat[];
  /**
   * Draws the tags on the screen. `false`: the text reads clean, without
   * fills, lines or blocks; the tags are still there, and the box still opens.
   * Apart from `copyMarkers`. Default `true`.
   */
  showMarkers?: boolean;
  /** The sections of the text: each one shows as a chip in the gutter, where it starts. */
  sections?: readonly TextSection[];
  /** Replaces the default shortcuts; what does not come stays as it is. */
  shortcuts?: Partial<EditorShortcuts>;
  /**
   * The cards that open at the cursor with what the keys do there: over a
   * suggestion and over a selection. Default `true`.
   */
  hints?: boolean;
  /** The text can be read and walked, not changed. Default `false`. */
  readonly?: boolean;
  /** The language of the text, for the spell checker and the screen reader. */
  lang?: string;
  /** Default `true`. */
  spellcheck?: boolean;
  /** Shallow merge over `TAGGED_TEXT_EDITOR_LABELS`. */
  labels?: Partial<TaggedTextEditorLabels>;
}

/** The tag the person chose in the box, and where it goes. */
export interface TagChoice extends TextSpan {
  /** The id of the option chosen. */
  readonly option: string;
  /**
   * The marked range the cursor was in, or that the selection matches, when
   * there is one: the project may want to change its type instead of adding.
   */
  readonly rangeId: string | null;
}

export interface TaggedTextEditorEmits {
  /** `update:text`: the text the person asks for. The project takes it or not. */
  (e: 'update:text', text: string): void;
  /** `edit`: the same request as one change, to move the ranges along (`applyTextEdit`). */
  (e: 'edit', edit: TextEdit, text: string): void;
  /** `select`: the cursor or the selection moved. */
  (e: 'select', selection: TextSpan): void;
  /** `tag`: the person chose a tag in the box, for the cursor or the selection. */
  (e: 'tag', choice: TagChoice): void;
  /** `accept`: `Tab` on a suggestion. */
  (e: 'accept', range: TaggedRange): void;
  /** `dismiss`: `Esc` on a suggestion. */
  (e: 'dismiss', range: TaggedRange): void;
  /** `undo`: the person asked to undo. The history is the project's (`edit-history`). */
  (e: 'undo'): void;
  /** `redo`: the person asked to redo. */
  (e: 'redo'): void;
  /** `section`: the person used the chip of a section; the cursor is already there. */
  (e: 'section', section: TextSection): void;
  /**
   * `paste-tags`: the person pasted what a tagged text editor copied with
   * `data`. The text came by `update:text` and `edit`, as always; these are its
   * tags, already at their place in this text, with the ids they had there.
   * Taking them is up to the project.
   */
  (e: 'paste-tags', ranges: readonly TaggedRange[]): void;
  /** `announce`: what the screen reader has just heard. */
  (e: 'announce', text: string): void;
}

export interface TaggedTextEditorSlots {}

/** What the editor offers to whoever hosts it. */
export interface TaggedTextEditorExposed {
  focus: () => void;
  /** Takes the cursor (or the selection) to a place of the text and gives the editor the focus. */
  goTo: (start: number, end?: number) => void;
  /**
   * Opens the tag box at the cursor. With a `warning`, the box says why the
   * last choice did not hold.
   */
  openPicker: (warning?: string) => void;
  closePicker: () => void;
  /** Says something to the screen reader, politely. */
  announce: (text: string) => void;
}
