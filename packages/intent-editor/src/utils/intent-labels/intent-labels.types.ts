import type { FalhaDaSessao } from '@prisma-intent/writing';
import type { TaggedTextEditorLabels } from '@storytype/components';
import type { SessionAttempt } from '../session-translation/session-translation.types';

/** What the conference of a part says: the `estado` of its `ResultadoDaConferencia`. */
export type ConferenceState = 'cumprida' | 'nao_cumprida' | 'a_confirmar';

/** One kind of refusal of the session: the `falha` of a `FalhaDaSessao`. */
export type FailureKind = FalhaDaSessao['falha'];

/** How each refusal of the session is told to the person, by its kind. */
export type FailureLabels = {
  readonly [K in FailureKind]: (failure: Extract<FalhaDaSessao, { falha: K }>) => string;
};

/**
 * The texts of the editor by intention. The names of the types, of the
 * attributes and of the parts are not here: they come from the registries of
 * the model, already in the language of the project.
 */
export interface IntentTextEditorLabels {
  /** The name of each result of the conference. */
  states: Readonly<Record<ConferenceState, string>>;
  /** A part of the document, from the name of its type and from its id. */
  part: (type: string, id: string) => string;
  /** The description of a part in the gutter: what it is, its result and why. */
  conference: (part: string, state: string, reasons: readonly string[]) => string;
  /** A promised piece of information the text of the part does not have. */
  missing: (what: string) => string;
  /** A piece of information the part must not reveal, and its text has. */
  exceeding: (what: string) => string;
  /** The model declares the part and the text does not have it. */
  absent: string;
  /**
   * Why a part is still to be confirmed. `why` is what the session says, and
   * `@prisma-intent/writing` says it in Portuguese: the English default does
   * not repeat it.
   */
  toConfirm: (why: string) => string;
  /** The evaluator concluded the intention is not fulfilled. */
  opinion: (justification: string) => string;
  /** A type with one of its attributes: "Person with role". */
  attributeOf: (type: string, attribute: string) => string;
  /** The title of the list of the parts the text does not have. */
  absentParts: string;
  /** The option of the tag box that sets one attribute: "Person · author". */
  attributeOption: (type: string, value: string) => string;
  /** The option of the tag box that takes the tag away. */
  removeTag: string;
  /** What shows beside it. */
  removeTagDescription: string;
  /** What a marked stretch is: the type and its attributes, as `name: value`. */
  tag: (type: string, attributes: readonly string[]) => string;
  /** What the person tried, by the kind of attempt. */
  attempts: Readonly<Record<SessionAttempt['attempt'], string>>;
  /** Why the session refused it. */
  failures: FailureLabels;
  /** The whole refusal: what was tried and why it did not hold. */
  refusal: (attempt: string, reason: string) => string;
  /** The button that closes the refusal. */
  closeRefusal: string;
  /** Accessible name of the strip of notices under the text. */
  notices: string;
  /** The texts of the editor underneath. */
  editor: Partial<TaggedTextEditorLabels>;
}
