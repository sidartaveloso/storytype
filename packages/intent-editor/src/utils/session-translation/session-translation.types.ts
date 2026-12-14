import type { AtributosDaTag, Tag } from '@prisma-intent/core';
import type { ChaveDaParte, Faixa, FalhaDaSessao, SessaoDeEscrita } from '@prisma-intent/writing';
import type {
  TagChoice,
  TaggedRange,
  TagPickerOption,
  TextEdit,
  TextSection,
  TextSpan,
} from '@storytype/components';
import type { ConferenceState } from '../intent-labels/intent-labels.types';

/**
 * What the editor underneath says the person did, as one value: the events of
 * `TaggedTextEditor` that change the document.
 */
export type EditorEvent =
  | { readonly event: 'edit'; readonly edit: TextEdit }
  | { readonly event: 'tag'; readonly choice: TagChoice }
  | { readonly event: 'accept'; readonly range: TaggedRange }
  | { readonly event: 'dismiss'; readonly range: TaggedRange }
  | { readonly event: 'undo' }
  | { readonly event: 'redo' };

/**
 * What the person tried on the session: one operation of `SessaoDeEscrita`,
 * with what it takes. `retag` is the only one that is two (`desmarcar` and
 * `marcar`): the session has no operation that changes a tag.
 */
export type SessionAttempt =
  | { readonly attempt: 'write'; readonly faixa: Faixa; readonly texto: string }
  | { readonly attempt: 'tag'; readonly faixa: Faixa; readonly tag: Tag }
  | { readonly attempt: 'retag'; readonly faixa: Faixa; readonly tag: Tag }
  | { readonly attempt: 'untag'; readonly faixa: Faixa }
  | { readonly attempt: 'accept'; readonly id: string }
  | { readonly attempt: 'dismiss'; readonly id: string }
  | { readonly attempt: 'undo' }
  | { readonly attempt: 'redo' };

/** An attempt the session did not take, and why. */
export interface SessionRefusal {
  readonly attempt: SessionAttempt;
  readonly failure: FalhaDaSessao;
}

/** What the project gets to build the tag of a stretch. */
export interface TagRequest {
  /** The type chosen in the tag box. */
  readonly type: string;
  /** The attributes the option chosen already sets. */
  readonly attributes: AtributosDaTag;
  /** The text of the stretch. */
  readonly text: string;
  readonly span: TextSpan;
  readonly session: SessaoDeEscrita;
}

/** Builds the tag of a stretch: its id and its attributes. */
export type TagFor = (request: TagRequest) => Tag;

/** One thing the tag box offers, and the tag it stands for. */
export interface TagOffer {
  readonly option: TagPickerOption;
  readonly type: string;
  readonly attributes: AtributosDaTag;
}

/** A part the model declares and the text does not have. */
export interface AbsentPart {
  readonly part: ChaveDaParte;
  /** What it is, in full: the name of the part and why it is not fulfilled. */
  readonly description: string;
}

/** A section of the gutter that stands for one or more parts of the document. */
export interface PartSection extends TextSection {
  /** The parts that start in this paragraph, in the order of the text. */
  readonly parts: readonly ChaveDaParte[];
  /** The worst result among them. */
  readonly state: ConferenceState;
}

/** The state of a session as the editor underneath takes it. */
export interface SessionView {
  readonly text: string;
  /** The tags (`marked`) and the suggestions (`suggested`), in the order of the text. */
  readonly ranges: readonly TaggedRange[];
  /** The parts of the text, each with the result of its conference. */
  readonly sections: readonly PartSection[];
  readonly absentParts: readonly AbsentPart[];
}
