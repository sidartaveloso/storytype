import type { RegistroDeTipos, Tag } from '@prisma-intent/core';
import type {
  ChaveDaParte,
  ConferenciaDaParte,
  DescumprimentoDaParte,
  Faixa,
  FalhaDaSessao,
  ParteNaFaixa,
  ResultadoDaOperacao,
  SessaoDeEscrita,
} from '@prisma-intent/writing';
import {
  DEFAULT_TAG_STYLE,
  type TaggedRange,
  type TagPickerOption,
  type TagStyleMap,
} from '@storytype/components';
import type { ConferenceState, IntentTextEditorLabels } from '../intent-labels/intent-labels.types';
import type {
  AbsentPart,
  EditorEvent,
  PartSection,
  SessionAttempt,
  SessionRefusal,
  SessionView,
  TagFor,
  TagOffer,
  TagRequest,
} from './session-translation.types';

/** The id of the option of the tag box that takes the tag away. */
export const REMOVE_TAG_OPTION = 'storytype:remove-tag';

/** The sign of each result of the conference: the chip never rests on colour. */
export const CONFERENCE_SYMBOLS: Readonly<Record<ConferenceState, string>> = {
  cumprida: '✓',
  nao_cumprida: '✗',
  a_confirmar: '?',
};

const TAG = 'tag:';
const SUGGESTION = 'suggestion:';
/** From the best to the worst: the section of several parts takes the worst. */
const SEVERITY: readonly ConferenceState[] = ['cumprida', 'a_confirmar', 'nao_cumprida'];

const keyOf = (part: ChaveDaParte): string => `${part.tipo}\u0000${part.id}`;
const nameOf = (registry: RegistroDeTipos, type: string): string => registry[type]?.nome ?? type;

// ─── From the session to the editor ──────────────────────────────────────────

/** The id of the range of a tag: the session names a tag by where it is. */
export const tagRangeId = (faixa: Faixa): string => `${TAG}${faixa.inicio}:${faixa.fim}`;

/** The id of the range of a suggestion. */
export const suggestionRangeId = (id: string): string => `${SUGGESTION}${id}`;

function tagLabel(session: SessaoDeEscrita, tag: Tag, labels: IntentTextEditorLabels): string {
  const attributes = Object.entries(tag.atributos).map(([name, value]) => `${name}: ${value}`);
  return labels.tag(nameOf(session.modelo.tipos, tag.tipo), attributes);
}

function rangesOf(session: SessaoDeEscrita, labels: IntentTextEditorLabels): TaggedRange[] {
  const { tags, sugestoes } = session.estado;
  return [
    ...tags.map(
      ({ faixa, tag }): TaggedRange => ({
        id: tagRangeId(faixa),
        type: tag.tipo,
        start: faixa.inicio,
        end: faixa.fim,
        label: tagLabel(session, tag, labels),
        status: 'marked',
      })
    ),
    ...sugestoes.map(
      ({ id, faixa, tag }): TaggedRange => ({
        id: suggestionRangeId(id),
        type: tag.tipo,
        start: faixa.inicio,
        end: faixa.fim,
        label: tagLabel(session, tag, labels),
        status: 'suggested',
      })
    ),
  ].sort((a, b) => a.start - b.start || a.end - b.end);
}

function reasonOf(
  session: SessaoDeEscrita,
  reason: DescumprimentoDaParte,
  labels: IntentTextEditorLabels
): string {
  const { tipos } = session.modelo;
  switch (reason.descumprimento) {
    case 'falta':
    case 'excede': {
      const { informacao } = reason;
      const type = nameOf(tipos, informacao.tipo);
      const what =
        informacao.alcance === 'atributo' ? labels.attributeOf(type, informacao.atributo) : type;
      return reason.descumprimento === 'falta' ? labels.missing(what) : labels.exceeding(what);
    }
    case 'ausente':
      return labels.absent;
    case 'parecer':
      return labels.opinion(reason.justificativa);
  }
}

/** What a part is and how its conference went, in one sentence. */
function conferenceText(
  session: SessaoDeEscrita,
  conference: ConferenciaDaParte,
  labels: IntentTextEditorLabels
): string {
  const { parte, resultado } = conference;
  const name = labels.part(nameOf(session.modelo.tiposDeParte, parte.tipo), parte.id);
  const reasons =
    resultado.estado === 'nao_cumprida'
      ? resultado.descumprimentos.map(reason => reasonOf(session, reason, labels))
      : resultado.estado === 'a_confirmar'
        ? [labels.toConfirm(resultado.porque)]
        : [];
  return labels.conference(name, labels.states[resultado.estado], reasons);
}

/** Every part of the text, those inside after the one that holds them. */
const flatten = (parts: readonly ParteNaFaixa[]): readonly ParteNaFaixa[] =>
  parts.flatMap(part => [part, ...flatten(part.partes)]);

const paragraphStart = (text: string, position: number): number =>
  position === 0 ? 0 : text.lastIndexOf('\n', position - 1) + 1;

function sectionsOf(
  session: SessaoDeEscrita,
  conferences: ReadonlyMap<string, ConferenciaDaParte>,
  labels: IntentTextEditorLabels
): PartSection[] {
  const { texto, partes } = session.estado;
  const sections = new Map<number, PartSection>();
  flatten(partes).forEach((part, index) => {
    const conference = conferences.get(keyOf(part));
    if (conference === undefined) return;
    const paragraph = paragraphStart(texto, part.faixa.inicio);
    const state = conference.resultado.estado;
    const description = conferenceText(session, conference, labels);
    const key: ChaveDaParte = { tipo: part.tipo, id: part.id };
    const before = sections.get(paragraph);
    if (before === undefined) {
      sections.set(paragraph, {
        position: part.faixa.inicio,
        chip: `${CONFERENCE_SYMBOLS[state]} ${index + 1}`,
        description,
        parts: [key],
        state,
      });
      return;
    }
    const worst = SEVERITY.indexOf(state) > SEVERITY.indexOf(before.state) ? state : before.state;
    sections.set(paragraph, {
      ...before,
      chip: before.chip.replace(CONFERENCE_SYMBOLS[before.state], CONFERENCE_SYMBOLS[worst]),
      description: `${before.description} ${description}`,
      parts: [...before.parts, key],
      state: worst,
    });
  });
  return [...sections.values()];
}

/**
 * The state of a session as the editor underneath takes it: the text, the
 * tags and the suggestions as ranges, each part of the text as a section of
 * the gutter with the result of its conference, and the parts of the model
 * the text does not have.
 */
export function sessionView(session: SessaoDeEscrita, labels: IntentTextEditorLabels): SessionView {
  const conferences = session.conferir();
  const byPart = new Map(conferences.map(conference => [keyOf(conference.parte), conference]));
  const inText = new Set(flatten(session.estado.partes).map(keyOf));
  const absentParts = conferences
    .filter(conference => !inText.has(keyOf(conference.parte)))
    .map(
      (conference): AbsentPart => ({
        part: conference.parte,
        description: conferenceText(session, conference, labels),
      })
    );
  return {
    text: session.estado.texto,
    ranges: rangesOf(session, labels),
    sections: sectionsOf(session, byPart, labels),
    absentParts,
  };
}

// ─── The tag box, from the registry of types ─────────────────────────────────

/**
 * What the tag box offers, from the registry of types: each type and, under
 * it, each value an enumerated attribute accepts. The type alone is left out
 * when one of its enumerated attributes is always required: the session
 * would refuse it.
 */
export function tagOffers(
  registry: RegistroDeTipos,
  labels: Pick<IntentTextEditorLabels, 'attributeOption'>
): readonly TagOffer[] {
  return Object.values(registry).flatMap((type): TagOffer[] => {
    const enumerated = Object.entries(type.atributos).flatMap(([name, attribute]) =>
      attribute.valores === 'enumerados' ? [{ name, attribute }] : []
    );
    const bare: TagOffer[] = enumerated.some(
      ({ attribute }) => attribute.presenca === 'obrigatoria'
    )
      ? []
      : [
          {
            type: type.id,
            attributes: {},
            option: { id: type.id, label: type.nome, description: type.descricao },
          },
        ];
    const valued = enumerated.flatMap(({ name, attribute }) =>
      attribute.aceitos.map(
        (value): TagOffer => ({
          type: type.id,
          attributes: { [name]: value },
          option: {
            id: `${type.id}::${name}=${value}`,
            label: labels.attributeOption(type.nome, value),
            description: attribute.descricao,
            group: type.nome,
            keywords: [name, value],
          },
        })
      )
    );
    return [...bare, ...valued];
  });
}

/** The option that takes away the tag the cursor is on. */
export function removeTagOption(
  labels: Pick<IntentTextEditorLabels, 'removeTag' | 'removeTagDescription'>
): TagPickerOption {
  return {
    id: REMOVE_TAG_OPTION,
    label: labels.removeTag,
    description: labels.removeTagDescription,
  };
}

// ─── The drawing of the types ────────────────────────────────────────────────

/** The types of the registry the drawing does not cover, in the order of the registry. */
export function uncoveredTypes(
  registry: RegistroDeTipos,
  tagStyles: TagStyleMap
): readonly string[] {
  return Object.keys(registry).filter(type => tagStyles[type] === undefined);
}

/**
 * The drawing the editor underneath takes: that of the project, each type
 * with the name the registry gives it unless the drawing already names it. A
 * type the drawing forgot takes `DEFAULT_TAG_STYLE`.
 */
export function tagStylesOf(registry: RegistroDeTipos, tagStyles: TagStyleMap): TagStyleMap {
  return {
    ...tagStyles,
    ...Object.fromEntries(
      Object.values(registry).map(type => {
        const style = tagStyles[type.id] ?? DEFAULT_TAG_STYLE;
        return [type.id, { ...style, label: style.label ?? type.nome }];
      })
    ),
  };
}

// ─── From the editor to the session ──────────────────────────────────────────

/** Lower case, no accents, and `_` wherever there is no letter and no digit. */
function normalised(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function fitsForm(form: string, id: string): boolean {
  try {
    return id !== '' && new RegExp(form).test(id);
  } catch {
    return false;
  }
}

/**
 * The tag of a stretch when the project does not say how to build it. The id
 * is that of the object of the same type the document already cites with the
 * same text; with none, the text normalised or, if only the text as written
 * fits the form of the id of the type, the text.
 */
export const defaultTagFor: TagFor = ({ type, attributes, text, session }: TagRequest): Tag => {
  const written = text.trim();
  const { texto } = session.estado;
  const cited = session
    .objetos()
    .find(
      object =>
        object.tipo === type &&
        object.citacoes.some(
          ({ inicio, fim }) =>
            texto.slice(inicio, fim).trim().toLowerCase() === written.toLowerCase()
        )
    );
  if (cited !== undefined) return { tipo: type, id: cited.id, atributos: attributes };
  const form = session.modelo.tipos[type]?.formaDoId ?? '';
  const id =
    [normalised(written), written].find(candidate => fitsForm(form, candidate)) ??
    normalised(written);
  return { tipo: type, id, atributos: attributes };
};

function faixaOfRange(session: SessaoDeEscrita, rangeId: string | null): Faixa | null {
  if (rangeId === null) return null;
  return session.estado.tags.find(({ faixa }) => tagRangeId(faixa) === rangeId)?.faixa ?? null;
}

function suggestionOfRange(rangeId: string): string | null {
  return rangeId.startsWith(SUGGESTION) ? rangeId.slice(SUGGESTION.length) : null;
}

export interface AttemptOptions {
  /** What the tag box offered: `tagOffers` of the registry of the model. */
  readonly offers: readonly TagOffer[];
  readonly tagFor: TagFor;
}

/**
 * The operation of the session an event of the editor stands for, or `null`
 * when it stands for none: an option the box did not offer, the removal of a
 * tag where there is none, a range that is not a suggestion.
 */
export function attemptOf(
  session: SessaoDeEscrita,
  event: EditorEvent,
  { offers, tagFor }: AttemptOptions
): SessionAttempt | null {
  switch (event.event) {
    case 'edit': {
      const { start, removed, inserted } = event.edit;
      return { attempt: 'write', faixa: { inicio: start, fim: start + removed }, texto: inserted };
    }
    case 'tag': {
      const { choice } = event;
      const marked = faixaOfRange(session, choice.rangeId);
      if (choice.option === REMOVE_TAG_OPTION) {
        return marked === null ? null : { attempt: 'untag', faixa: marked };
      }
      const offer = offers.find(({ option }) => option.id === choice.option);
      if (offer === undefined) return null;
      const faixa = marked ?? { inicio: choice.start, fim: choice.end };
      const tag = tagFor({
        type: offer.type,
        attributes: offer.attributes,
        text: session.estado.texto.slice(faixa.inicio, faixa.fim),
        span: { start: faixa.inicio, end: faixa.fim },
        session,
      });
      return { attempt: marked === null ? 'tag' : 'retag', faixa, tag };
    }
    case 'accept':
    case 'dismiss': {
      const id = suggestionOfRange(event.range.id);
      return id === null ? null : { attempt: event.event, id };
    }
    case 'undo':
      return { attempt: 'undo' };
    case 'redo':
      return { attempt: 'redo' };
  }
}

/**
 * Does on the session what the person tried. The session is a value: what
 * comes back is the next one, or the refusal, and the one given stays as it
 * was.
 */
export function applyAttempt(
  session: SessaoDeEscrita,
  attempt: SessionAttempt
): ResultadoDaOperacao {
  switch (attempt.attempt) {
    case 'write':
      return session.escrever(attempt.faixa, attempt.texto);
    case 'tag':
      return session.marcar(attempt.faixa, attempt.tag);
    case 'retag': {
      const untagged = session.desmarcar(attempt.faixa);
      return untagged.resultado === 'feito'
        ? untagged.sessao.marcar(attempt.faixa, attempt.tag)
        : untagged;
    }
    case 'untag':
      return session.desmarcar(attempt.faixa);
    case 'accept':
      return session.aceitar(attempt.id);
    case 'dismiss':
      return session.recusar(attempt.id);
    case 'undo':
      return session.desfazer();
    case 'redo':
      return session.refazer();
  }
}

// ─── The refusal ─────────────────────────────────────────────────────────────

function failureText(failure: FalhaDaSessao, labels: IntentTextEditorLabels): string {
  const say = labels.failures[failure.falha] as (failure: FalhaDaSessao) => string;
  return say(failure);
}

/** What the person tried and why the session did not take it, in one sentence. */
export function refusalText(refusal: SessionRefusal, labels: IntentTextEditorLabels): string {
  return labels.refusal(
    labels.attempts[refusal.attempt.attempt],
    failureText(refusal.failure, labels)
  );
}
