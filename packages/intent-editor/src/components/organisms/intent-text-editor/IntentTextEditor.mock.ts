import { registrarTipos, type Tag } from '@prisma-intent/core';
import {
  criarSessao,
  definirModelo,
  type ModeloDoDocumento,
  type ParteAEnvolver,
  type ResultadoDaOperacao,
  type SessaoDeEscrita,
} from '@prisma-intent/writing';
import type { TagStyleMap } from '@storytype/components';
import { INTENT_TEXT_EDITOR_LABELS_PT_BR } from '../../../utils/intent-labels';
import type {
  IntentTextEditorEmits,
  IntentTextEditorModels,
  IntentTextEditorProps,
  IntentTextEditorType,
} from './IntentTextEditor.types';

/**
 * A made-up document: the minutes of an association of lantern keepers. The
 * people, the place and the dates do not exist.
 */
const WORDS = {
  en: {
    paragraphs: [
      'MINUTES OF THE SPRING MEETING',
      'The Lantern Keepers of the North Pier met at the boathouse on 12 March. Mara Voss took the chair and Tobias Reed kept the minutes.',
      'It was agreed that the north lantern is lit at dusk and put out at dawn. The oil is bought within 30 days by Tobias Reed.',
      'Nothing else being raised, the meeting closed before the tide turned.',
    ],
    place: 'the boathouse',
    date: '12 March',
    chair: 'Mara Voss',
    secretary: 'Tobias Reed',
    deadline: 'within 30 days',
    types: {
      person: ['Person', 'Who was at the meeting.', 'What the person did at the meeting.'],
      date: ['Date', 'A day of the year.'],
      deadline: ['Deadline', 'By when something is done.'],
      place: ['Place', 'A named place.'],
    },
    roles: ['chair', 'secretary'],
    parts: {
      opening: ['Opening', 'Who met, where and when.'],
      decisions: ['Decisions', 'What was agreed, by whom and by when.'],
      closing: ['Closing', 'How the meeting ended.'],
      signatures: ['Signatures', 'Who signs the minutes.'],
    },
    intents: {
      opening: [
        'The reader learns who met.',
        'Find who chaired and when.',
        'Who chaired and the date are marked.',
      ],
      decisions: [
        'The reader learns what to do.',
        'Find who does what by when.',
        'Who and the deadline are marked.',
      ],
      closing: ['Calm: nothing was left open.', 'File the minutes.'],
      signatures: ['The reader trusts the minutes.', 'Check who signed.', 'Who signed is marked.'],
    },
  },
  pt: {
    paragraphs: [
      'ATA DA REUNIÃO DE PRIMAVERA',
      'Os Faroleiros do Cais Norte se reuniram na casa de barcos em 12 de março. Mara Voss presidiu a reunião e Tobias Reed lavrou a ata.',
      'Ficou decidido que o farol do norte é aceso ao anoitecer e apagado ao amanhecer. O óleo é comprado em 30 dias por Tobias Reed.',
      'Nada mais havendo a tratar, a reunião foi encerrada antes de a maré virar.',
    ],
    place: 'casa de barcos',
    date: '12 de março',
    chair: 'Mara Voss',
    secretary: 'Tobias Reed',
    deadline: 'em 30 dias',
    types: {
      person: ['Pessoa', 'Quem esteve na reunião.', 'O que a pessoa fez na reunião.'],
      date: ['Data', 'Um dia do ano.'],
      deadline: ['Prazo', 'Até quando algo é feito.'],
      place: ['Lugar', 'Um lugar com nome.'],
    },
    roles: ['presidente', 'secretário'],
    parts: {
      opening: ['Abertura', 'Quem se reuniu, onde e quando.'],
      decisions: ['Decisões', 'O que foi decidido, por quem e até quando.'],
      closing: ['Encerramento', 'Como a reunião terminou.'],
      signatures: ['Assinaturas', 'Quem assina a ata.'],
    },
    intents: {
      opening: [
        'Quem lê fica sabendo quem se reuniu.',
        'Achar quem presidiu e quando.',
        'Quem presidiu e a data estão marcados.',
      ],
      decisions: [
        'Quem lê fica sabendo o que fazer.',
        'Achar quem faz o quê e até quando.',
        'A pessoa e o prazo estão marcados.',
      ],
      closing: ['Calma: nada ficou em aberto.', 'Arquivar a ata.'],
      signatures: [
        'Quem lê confia na ata.',
        'Conferir quem assinou.',
        'Quem assinou está marcado.',
      ],
    },
  },
} as const;

type Language = keyof typeof WORDS;

function modelOf(language: Language): ModeloDoDocumento {
  const words = WORDS[language];
  const [role1, role2] = words.roles;
  const type = ([nome, descricao]: readonly string[], formaDoId: string) => ({
    nome,
    descricao,
    formaDoId,
    declaracao: 'dispensada' as const,
    atributos: {},
  });
  const tipos = registrarTipos({
    person: {
      nome: words.types.person[0],
      descricao: words.types.person[1],
      formaDoId: '^[a-z_]+$',
      declaracao: 'exigida',
      atributos: {
        role: {
          descricao: words.types.person[2],
          valores: 'enumerados',
          aceitos: [role1, role2],
          presenca: 'opcional',
        },
      },
    },
    date: type(words.types.date, '^[a-z0-9_]+$'),
    deadline: type(words.types.deadline, '^[a-z0-9_]+$'),
    place: type(words.types.place, '^[a-z_]+$'),
  });
  const partType = ([nome, descricao]: readonly string[]) => ({
    nome,
    descricao,
    formaDoId: '^[a-z_]+$',
    declaracao: 'exigida' as const,
    atributos: {},
  });
  const tiposDeParte = registrarTipos({
    opening: partType(words.parts.opening),
    decisions: partType(words.parts.decisions),
    closing: partType(words.parts.closing),
    signatures: partType(words.parts.signatures),
  });
  const functional = ([proposito, acao, criterioDeSucesso]: readonly string[]) => ({
    natureza: 'funcional' as const,
    proposito,
    acao,
    criterioDeSucesso,
  });
  return definirModelo({
    tipos,
    tiposDeParte,
    partes: [
      {
        tipo: 'opening',
        id: 'opening',
        parte: {
          motivacao: words.parts.opening[1],
          intencao: functional(words.intents.opening),
          informacao: [
            { alcance: 'atributo', tipo: 'person', atributo: 'role' },
            { alcance: 'tipo', tipo: 'date' },
          ],
          informacaoVedada: [],
          precondicao: 'dispensada',
        },
      },
      {
        tipo: 'decisions',
        id: 'decisions',
        parte: {
          motivacao: words.parts.decisions[1],
          intencao: functional(words.intents.decisions),
          informacao: [
            { alcance: 'tipo', tipo: 'person' },
            { alcance: 'tipo', tipo: 'deadline' },
          ],
          informacaoVedada: [{ alcance: 'tipo', tipo: 'place' }],
          precondicao: 'dispensada',
        },
      },
      {
        tipo: 'closing',
        id: 'closing',
        parte: {
          motivacao: words.parts.closing[1],
          intencao: {
            natureza: 'persuasiva',
            sentimento: words.intents.closing[0],
            acao: words.intents.closing[1],
          },
          informacao: [],
          informacaoVedada: [],
          precondicao: 'dispensada',
        },
      },
      {
        tipo: 'signatures',
        id: 'signatures',
        parte: {
          motivacao: words.parts.signatures[1],
          intencao: functional(words.intents.signatures),
          informacao: [{ alcance: 'tipo', tipo: 'person' }],
          informacaoVedada: [],
          precondicao: 'dispensada',
        },
      },
    ],
    parecer: 'aconselha',
  });
}

/** The session after an operation the sample knows the session takes. */
function done(result: ResultadoDaOperacao): SessaoDeEscrita {
  if (result.resultado === 'recusado') {
    throw new Error(`The sample was refused: ${JSON.stringify(result.falha)}`);
  }
  return result.sessao;
}

/** Where a stretch of the text is: the `occurrence`-th time it shows up. */
export function stretchOf(text: string, stretch: string, occurrence = 1) {
  let inicio = -1;
  for (let found = 0; found < occurrence; found += 1) inicio = text.indexOf(stretch, inicio + 1);
  if (inicio < 0) throw new Error(`The text has no "${stretch}"`);
  return { inicio, fim: inicio + stretch.length };
}

/**
 * The minutes as a session: the title, then three parts, one of each result.
 * The opening is fulfilled; the decisions miss a person and a deadline, which
 * are there as suggestions; the closing waits for an opinion. The model also
 * declares the signatures, which the text does not have.
 */
function sessionOf(language: Language): SessaoDeEscrita {
  const words = WORDS[language];
  const [role1, role2] = words.roles;
  const [, opening, decisions, closing] = words.paragraphs;
  const text = words.paragraphs.join('\n\n');
  const part = (tipo: string): ParteAEnvolver => ({
    tipo,
    id: tipo,
    atributos: {},
    declarada: 'no_modelo',
  });
  const person = (id: string, role?: string): Tag => ({
    tipo: 'person',
    id,
    atributos: role === undefined ? {} : { role },
  });

  let session = done(criarSessao(modelOf(language)).escrever({ inicio: 0, fim: 0 }, text));
  session = done(session.envolver(stretchOf(text, opening), part('opening')));
  session = done(session.envolver(stretchOf(text, decisions), part('decisions')));
  session = done(session.envolver(stretchOf(text, closing), part('closing')));
  session = done(
    session.marcar(stretchOf(text, words.place), { tipo: 'place', id: 'boathouse', atributos: {} })
  );
  session = done(
    session.marcar(stretchOf(text, words.date), { tipo: 'date', id: '12_03', atributos: {} })
  );
  session = done(session.marcar(stretchOf(text, words.chair), person('mara_voss', role1)));
  session = done(session.marcar(stretchOf(text, words.secretary), person('tobias_reed', role2)));
  session = done(
    session.sugerir(stretchOf(text, words.deadline), {
      tipo: 'deadline',
      id: '30_days',
      atributos: {},
    })
  );
  session = done(session.sugerir(stretchOf(text, words.secretary, 2), person('tobias_reed')));
  return session;
}

/** The minutes in English, ready to edit. */
export const MINUTES_SESSION_MOCK: SessaoDeEscrita = sessionOf('en');

/** The same minutes, and the same model, in Brazilian Portuguese. */
export const MINUTES_SESSION_PT_BR_MOCK: SessaoDeEscrita = sessionOf('pt');

/** A session of the same model with nothing written yet. */
export const EMPTY_SESSION_MOCK: SessaoDeEscrita = criarSessao(modelOf('en'));

/** How each type of the model is drawn. Never colour alone: the line changes too. */
export const INTENT_TAG_STYLES_MOCK: TagStyleMap = {
  person: { color: '#1d4ed8' },
  date: { color: '#0f766e' },
  deadline: { color: '#b45309', stroke: 'wavy' },
  place: { color: '#be185d', stroke: 'dashed' },
};

/** A drawing that forgot two types of the model: `deadline` and `place`. */
export const INCOMPLETE_TAG_STYLES_MOCK: TagStyleMap = {
  person: { color: '#1d4ed8' },
  date: { color: '#0f766e' },
};

/** The minutes with their tags, their suggestions and their parts in the gutter. */
export const intentTextEditorMock: IntentTextEditorProps = {
  session: MINUTES_SESSION_MOCK,
  tagStyles: INTENT_TAG_STYLES_MOCK,
  lang: 'en',
};

/** A sheet still blank: every part of the model is absent. */
export const intentTextEditorEmptyMock: IntentTextEditorProps = {
  session: EMPTY_SESSION_MOCK,
  tagStyles: INTENT_TAG_STYLES_MOCK,
  lang: 'en',
};

/** The document, the model and every text in Brazilian Portuguese. */
export const intentTextEditorPortugueseMock: IntentTextEditorProps = {
  session: MINUTES_SESSION_PT_BR_MOCK,
  tagStyles: INTENT_TAG_STYLES_MOCK,
  lang: 'pt-BR',
  labels: INTENT_TEXT_EDITOR_LABELS_PT_BR,
};

/** The drawing does not cover every type of the model. */
export const intentTextEditorUncoveredMock: IntentTextEditorProps = {
  ...intentTextEditorMock,
  tagStyles: INCOMPLETE_TAG_STYLES_MOCK,
};

export const generateMockData = (): IntentTextEditorType => {
  const props: IntentTextEditorProps = { ...intentTextEditorMock };
  const models: IntentTextEditorModels = { session: props.session };
  const emits: IntentTextEditorEmits = {} as IntentTextEditorEmits;

  return { props, models, emits } satisfies IntentTextEditorType as IntentTextEditorType;
};
