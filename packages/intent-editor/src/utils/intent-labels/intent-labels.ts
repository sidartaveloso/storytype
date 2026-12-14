import type { FalhaDaSessao } from '@prisma-intent/writing';
import { TAGGED_TEXT_EDITOR_LABELS_PT_BR } from '@storytype/components';
import type { FailureLabels, IntentTextEditorLabels } from './intent-labels.types';

type Marking = Extract<FalhaDaSessao, { falha: 'marcacao_recusada' }>['falhas'][number];

/** One line per thing the registry of types did not take. */
function markingFailures(
  failures: readonly Marking[],
  say: {
    unknownType: (type: string) => string;
    noId: string;
    unknownAttribute: (attribute: string) => string;
    valueNotAccepted: (attribute: string, value: string, accepted: readonly string[]) => string;
    attributeRequired: (attribute: string) => string;
    other: string;
  }
): string {
  const lines = failures.map(failure => {
    switch (failure.falha) {
      case 'tipo_nao_registrado':
        return say.unknownType(failure.tipo);
      case 'id_ausente':
        return say.noId;
      case 'atributo_nao_declarado':
        return say.unknownAttribute(failure.atributo);
      case 'valor_fora_dos_aceitos':
        return say.valueNotAccepted(failure.atributo, failure.valor, failure.aceitos);
      case 'atributo_obrigatorio_ausente':
        return say.attributeRequired(failure.atributo);
      default:
        return say.other;
    }
  });
  return [...new Set(lines)].join(' ');
}

const FAILURES: FailureLabels = {
  faixa_invalida: () => 'There is no stretch of the text selected for it.',
  tag_sobreposta: () => 'Part of this stretch already has a tag.',
  tag_inexistente: () => 'There is no tag exactly on this stretch.',
  marcacao_recusada: ({ falhas }) =>
    markingFailures(falhas, {
      unknownType: type => `The type "${type}" is not registered.`,
      noId: 'The tag has no id.',
      unknownAttribute: attribute => `The type does not have the attribute "${attribute}".`,
      valueNotAccepted: (attribute, value, accepted) =>
        `"${value}" is not accepted in "${attribute}"; it takes ${accepted.join(', ')}.`,
      attributeRequired: attribute => `The attribute "${attribute}" is required.`,
      other: 'The registry of types does not take it.',
    }),
  sem_escrita: ({ motivo }) => motivo,
  faixa_cruza_parte: () => 'The stretch cuts a part of the document in the middle.',
  faixa_cruza_tag: () => 'The stretch cuts a tag in the middle.',
  objeto_com_outro_tipo: ({ id }) => `"${id}" already names something of another type.`,
  sugestao_ja_recusada: () => 'This suggestion was already dismissed on this stretch.',
  sugestao_inexistente: () => 'The suggestion is no longer there.',
  duvida_inexistente: () => 'The question is no longer there.',
  duvida_ja_respondida: () => 'The question was already answered.',
  parte_repetida: () => 'The document already has this part.',
  parte_fora_do_modelo: () => 'The model of the document does not have this part.',
  parte_ja_declarada_no_modelo: () => 'The model of the document already declares this part.',
  parte_inexistente: () => 'The text does not have this part.',
  parecer_de_parte_funcional: () => 'This part is checked by itself, with no opinion.',
  nada_a_desfazer: () => 'There is nothing to undo.',
  nada_a_refazer: () => 'There is nothing to redo.',
};

const FAILURES_PT_BR: FailureLabels = {
  faixa_invalida: () => 'Não há um trecho do texto selecionado para isso.',
  tag_sobreposta: () => 'Parte deste trecho já tem uma tag.',
  tag_inexistente: () => 'Não há tag exatamente neste trecho.',
  marcacao_recusada: ({ falhas }) =>
    markingFailures(falhas, {
      unknownType: type => `O tipo "${type}" não está registrado.`,
      noId: 'A tag ficou sem id.',
      unknownAttribute: attribute => `O tipo não tem o atributo "${attribute}".`,
      valueNotAccepted: (attribute, value, accepted) =>
        `"${value}" não é aceito em "${attribute}"; valem ${accepted.join(', ')}.`,
      attributeRequired: attribute => `O atributo "${attribute}" é obrigatório.`,
      other: 'O registro de tipos não aceita.',
    }),
  sem_escrita: ({ motivo }) => motivo,
  faixa_cruza_parte: () => 'O trecho pega uma parte do documento pela metade.',
  faixa_cruza_tag: () => 'O trecho pega uma tag pela metade.',
  objeto_com_outro_tipo: ({ id }) => `"${id}" já é o nome de algo de outro tipo.`,
  sugestao_ja_recusada: () => 'Esta sugestão já foi recusada neste trecho.',
  sugestao_inexistente: () => 'A sugestão não está mais aí.',
  duvida_inexistente: () => 'A dúvida não está mais aí.',
  duvida_ja_respondida: () => 'A dúvida já foi respondida.',
  parte_repetida: () => 'O documento já tem esta parte.',
  parte_fora_do_modelo: () => 'O modelo do documento não tem esta parte.',
  parte_ja_declarada_no_modelo: () => 'O modelo do documento já declara esta parte.',
  parte_inexistente: () => 'O texto não tem esta parte.',
  parecer_de_parte_funcional: () => 'Esta parte se confere sozinha, sem parecer.',
  nada_a_desfazer: () => 'Não há o que desfazer.',
  nada_a_refazer: () => 'Não há o que refazer.',
};

/** The texts in English: the default. */
export const INTENT_TEXT_EDITOR_LABELS: IntentTextEditorLabels = {
  states: {
    cumprida: 'fulfilled',
    nao_cumprida: 'not fulfilled',
    a_confirmar: 'to be confirmed',
  },
  part: (type, id) => `${type} (${id})`,
  conference: (part, state, reasons) =>
    reasons.length === 0 ? `${part}: ${state}.` : `${part}: ${state}. ${reasons.join(' ')}`,
  missing: what => `Missing: ${what}.`,
  exceeding: what => `Must not have: ${what}.`,
  absent: 'The text does not have this part.',
  toConfirm: () => 'It waits for an opinion on this text.',
  opinion: justification => `Opinion: ${justification}`,
  attributeOf: (type, attribute) => `${type} with ${attribute}`,
  absentParts: 'Parts the text does not have yet',
  attributeOption: (type, value) => `${type} · ${value}`,
  removeTag: 'Remove the tag',
  removeTagDescription: 'the text stays',
  tag: (type, attributes) =>
    attributes.length === 0 ? type : `${type} (${attributes.join(', ')})`,
  attempts: {
    write: 'change the text',
    tag: 'tag the stretch',
    retag: 'change the tag',
    untag: 'remove the tag',
    accept: 'mark the suggestion',
    dismiss: 'dismiss the suggestion',
    undo: 'undo',
    redo: 'redo',
  },
  failures: FAILURES,
  refusal: (attempt, reason) => `Could not ${attempt}. ${reason}`,
  closeRefusal: 'Close',
  notices: 'Notices of the document',
  // In this editor the chips of the gutter are the parts of the document.
  editor: { gutter: { sections: 'Parts of the document' } },
};

/** The same texts in Brazilian Portuguese, ready to pass as `labels`. */
export const INTENT_TEXT_EDITOR_LABELS_PT_BR: IntentTextEditorLabels = {
  states: {
    cumprida: 'cumprida',
    nao_cumprida: 'não cumprida',
    a_confirmar: 'a confirmar',
  },
  part: (type, id) => `${type} (${id})`,
  conference: (part, state, reasons) =>
    reasons.length === 0 ? `${part}: ${state}.` : `${part}: ${state}. ${reasons.join(' ')}`,
  missing: what => `Falta: ${what}.`,
  exceeding: what => `Não pode ter: ${what}.`,
  absent: 'O texto não tem esta parte.',
  toConfirm: why => why,
  opinion: justification => `Parecer: ${justification}`,
  attributeOf: (type, attribute) => `${type} com ${attribute}`,
  absentParts: 'Partes que o texto ainda não tem',
  attributeOption: (type, value) => `${type} · ${value}`,
  removeTag: 'Tirar a tag',
  removeTagDescription: 'o texto fica',
  tag: (type, attributes) =>
    attributes.length === 0 ? type : `${type} (${attributes.join(', ')})`,
  attempts: {
    write: 'mudar o texto',
    tag: 'marcar o trecho',
    retag: 'trocar a tag',
    untag: 'tirar a tag',
    accept: 'marcar a sugestão',
    dismiss: 'recusar a sugestão',
    undo: 'desfazer',
    redo: 'refazer',
  },
  failures: FAILURES_PT_BR,
  refusal: (attempt, reason) => `Não deu para ${attempt}. ${reason}`,
  closeRefusal: 'Fechar',
  notices: 'Avisos do documento',
  editor: {
    ...TAGGED_TEXT_EDITOR_LABELS_PT_BR,
    gutter: { ...TAGGED_TEXT_EDITOR_LABELS_PT_BR.gutter, sections: 'Partes do documento' },
  },
};
