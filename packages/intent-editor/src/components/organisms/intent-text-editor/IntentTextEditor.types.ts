import type { SessaoDeEscrita } from '@prisma-intent/writing';
import type {
  EditorGutter,
  EditorShortcuts,
  GutterReveal,
  TagStyleMap,
  TextSpan,
} from '@storytype/components';
import type { IntentTextEditorLabels } from '../../../utils/intent-labels';
import type { SessionRefusal, TagFor } from '../../../utils/session-translation';

/**
 * IntentTextEditor — the editor of a document written by intention. It takes
 * a writing session of `@prisma-intent/writing` and shows it in the
 * `TaggedTextEditor` of `@storytype/components`: the text, the tags and the
 * suggestions come from the session, the tag box offers the types of the
 * registry of the model, and the gutter shows each part of the document with
 * the result of its conference. What the person does goes back as one
 * operation of the session: when the session takes it, the editor asks for
 * the next session by `update:session`; when it does not, the editor says
 * what was tried and why it did not hold.
 *
 * The session is a value and the project keeps it. The model comes with it
 * (`session.modelo`). The drawing of each type of tag is the project's: the
 * registry of types has no colour and no line.
 */
export interface IntentTextEditorType {
  models: IntentTextEditorModels;
  props: IntentTextEditorProps;
  emits: IntentTextEditorEmits;
}

export interface IntentTextEditorModels {
  /** The writing session. The editor never changes it: it asks, by `update:session`. */
  session: SessaoDeEscrita;
}

export interface IntentTextEditorProps extends IntentTextEditorModels {
  /**
   * The drawing of each type of tag of the model. It has to cover every type
   * of `session.modelo.tipos`: a type that is not here is drawn as
   * `DEFAULT_TAG_STYLE` and told by `uncovered`. The name of the type comes
   * from the registry unless the drawing gives a `label`.
   */
  tagStyles: TagStyleMap;
  /**
   * Builds the tag of a stretch from the type chosen: its id and its
   * attributes. Default `defaultTagFor`: the id of the object the document
   * already cites with the same text, or the text itself, normalised.
   */
  tagFor?: TagFor;
  /** The gutter at the left of the text. Default `paragraphs`. */
  gutter?: EditorGutter;
  /** When the gutter shows: see `TaggedTextEditor`. Default `auto`. */
  gutterReveal?: GutterReveal;
  /** Replaces the default shortcuts; what does not come stays as it is. */
  shortcuts?: Partial<EditorShortcuts>;
  /** The cards that open at the cursor with what the keys do there. Default `true`. */
  hints?: boolean;
  /** The text can be read and walked, not changed. Default `false`. */
  readonly?: boolean;
  /** The language of the text, for the spell checker and the screen reader. */
  lang?: string;
  /** Default `true`. */
  spellcheck?: boolean;
  /** Shallow merge over `INTENT_TEXT_EDITOR_LABELS`. */
  labels?: Partial<IntentTextEditorLabels>;
}

export interface IntentTextEditorEmits {
  /** `update:session`: the session after an operation it took. */
  (e: 'update:session', session: SessaoDeEscrita): void;
  /** `refusal`: an operation the session did not take, and why. The editor already shows it. */
  (e: 'refusal', refusal: SessionRefusal): void;
  /**
   * `uncovered`: the types of the model `tagStyles` does not draw. Said when
   * the editor opens and when the model or the drawing changes, only while
   * there is one.
   */
  (e: 'uncovered', types: readonly string[]): void;
  /** `select`: the cursor or the selection moved. */
  (e: 'select', selection: TextSpan): void;
  /** `announce`: what the screen reader has just heard. */
  (e: 'announce', text: string): void;
}

export interface IntentTextEditorSlots {}

/** What the editor offers to whoever hosts it. */
export interface IntentTextEditorExposed {
  focus: () => void;
  /** Takes the cursor (or the selection) to a place of the text and gives the editor the focus. */
  goTo: (start: number, end?: number) => void;
  /** Opens the tag box at the cursor. */
  openPicker: () => void;
  /** Closes the refusal that is showing. */
  closeRefusal: () => void;
}
