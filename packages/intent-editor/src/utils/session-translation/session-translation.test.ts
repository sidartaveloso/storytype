import { describe, expect, it } from 'vitest';
import {
  EMPTY_SESSION_MOCK,
  INCOMPLETE_TAG_STYLES_MOCK,
  INTENT_TAG_STYLES_MOCK,
  MINUTES_SESSION_MOCK,
  MINUTES_SESSION_PT_BR_MOCK,
  stretchOf,
} from '../../components/organisms/intent-text-editor/IntentTextEditor.mock';
import { INTENT_TEXT_EDITOR_LABELS, INTENT_TEXT_EDITOR_LABELS_PT_BR } from '../intent-labels';
import {
  applyAttempt,
  attemptOf,
  defaultTagFor,
  REMOVE_TAG_OPTION,
  refusalText,
  sessionView,
  tagOffers,
  tagStylesOf,
  uncoveredTypes,
} from './session-translation';
import type { SessionAttempt } from './session-translation.types';

const session = MINUTES_SESSION_MOCK;
const text = session.estado.texto;
const labels = INTENT_TEXT_EDITOR_LABELS;
const offers = tagOffers(session.modelo.tipos, labels);
const span = (stretch: string, occurrence = 1) => {
  const { inicio, fim } = stretchOf(text, stretch, occurrence);
  return { start: inicio, end: fim };
};
const rangeAt = (stretch: string, occurrence = 1) => {
  const { start, end } = span(stretch, occurrence);
  const range = sessionView(session, labels).ranges.find(r => r.start === start && r.end === end);
  if (range === undefined) throw new Error(`No range on "${stretch}"`);
  return range;
};

describe('from the session to the editor', () => {
  it('gives the text of the session as it is', () => {
    expect(sessionView(session, labels).text).toBe(text);
  });

  it('gives each tag as a marked range, with its type and what it is', () => {
    expect(rangeAt('Mara Voss')).toMatchObject({
      type: 'person',
      status: 'marked',
      label: 'Person (role: chair)',
    });
    expect(rangeAt('12 March')).toMatchObject({ type: 'date', status: 'marked', label: 'Date' });
  });

  it('gives each suggestion as a suggested range', () => {
    expect(rangeAt('within 30 days')).toMatchObject({ type: 'deadline', status: 'suggested' });
    expect(rangeAt('Tobias Reed', 2)).toMatchObject({ type: 'person', status: 'suggested' });
  });

  it('gives the ranges in the order of the text, each with its own id', () => {
    const { ranges } = sessionView(session, labels);
    expect(ranges.map(range => range.start)).toEqual(
      [...ranges.map(range => range.start)].sort((a, b) => a - b)
    );
    expect(new Set(ranges.map(range => range.id)).size).toBe(ranges.length);
  });

  it('gives each part of the text as a section, with the result of its conference', () => {
    const { sections } = sessionView(session, labels);
    expect(sections.map(section => [section.chip, section.state])).toEqual([
      ['✓ 1', 'cumprida'],
      ['✗ 2', 'nao_cumprida'],
      ['? 3', 'a_confirmar'],
    ]);
    expect(sections[0]?.position).toBe(text.indexOf('The Lantern Keepers'));
    expect(sections[0]?.description).toBe('Opening (opening): fulfilled.');
    expect(sections[1]?.description).toBe(
      'Decisions (decisions): not fulfilled. Missing: Person. Missing: Deadline.'
    );
    expect(sections[2]?.description).toBe(
      'Closing (closing): to be confirmed. It waits for an opinion on this text.'
    );
  });

  it('says what the part must not have and has', () => {
    const marked = session.marcar(stretchOf(text, 'the north lantern'), {
      tipo: 'place',
      id: 'lantern',
      atributos: {},
    });
    if (marked.resultado !== 'feito') throw new Error('refused');
    expect(sessionView(marked.sessao, labels).sections[1]?.description).toContain(
      'Must not have: Place.'
    );
  });

  it('names a promised attribute by its type', () => {
    const untagged = session.desmarcar(stretchOf(text, 'Mara Voss'));
    if (untagged.resultado !== 'feito') throw new Error('refused');
    const again = untagged.sessao.desmarcar(stretchOf(text, 'Tobias Reed'));
    if (again.resultado !== 'feito') throw new Error('refused');
    expect(sessionView(again.sessao, labels).sections[0]?.description).toBe(
      'Opening (opening): not fulfilled. Missing: Person with role.'
    );
  });

  it('lists the parts of the model the text does not have', () => {
    expect(sessionView(session, labels).absentParts).toEqual([
      {
        part: { tipo: 'signatures', id: 'signatures' },
        description: 'Signatures (signatures): not fulfilled. The text does not have this part.',
      },
    ]);
    expect(sessionView(EMPTY_SESSION_MOCK, labels).absentParts).toHaveLength(4);
    expect(sessionView(EMPTY_SESSION_MOCK, labels).sections).toEqual([]);
  });

  it('puts in one section the parts that start in the same paragraph, with the worst result', () => {
    const inner = session.envolver(stretchOf(text, 'The Lantern Keepers of the North Pier'), {
      tipo: 'signatures',
      id: 'signatures',
      atributos: {},
      declarada: 'no_modelo',
    });
    if (inner.resultado !== 'feito') throw new Error('refused');
    const [first] = sessionView(inner.sessao, labels).sections;
    expect(first?.parts).toEqual([
      { tipo: 'opening', id: 'opening' },
      { tipo: 'signatures', id: 'signatures' },
    ]);
    expect(first?.state).toBe('nao_cumprida');
    expect(first?.chip).toBe('✗ 1');
    expect(first?.description).toContain('Opening (opening): fulfilled.');
    expect(first?.description).toContain('Signatures (signatures): not fulfilled.');
  });

  it('speaks the language of the labels and of the model', () => {
    const view = sessionView(MINUTES_SESSION_PT_BR_MOCK, INTENT_TEXT_EDITOR_LABELS_PT_BR);
    expect(view.sections[1]?.description).toBe(
      'Decisões (decisions): não cumprida. Falta: Pessoa. Falta: Prazo.'
    );
  });
});

describe('the tag box, from the registry of types', () => {
  it('offers each type, with its name and its description', () => {
    const plain = offers.filter(offer => Object.keys(offer.attributes).length === 0);
    expect(plain.map(offer => offer.option)).toEqual([
      { id: 'person', label: 'Person', description: 'Who was at the meeting.' },
      { id: 'date', label: 'Date', description: 'A day of the year.' },
      { id: 'deadline', label: 'Deadline', description: 'By when something is done.' },
      { id: 'place', label: 'Place', description: 'A named place.' },
    ]);
  });

  it('offers each accepted value of each enumerated attribute, under the type', () => {
    const valued = offers.filter(offer => Object.keys(offer.attributes).length > 0);
    expect(valued).toEqual([
      {
        type: 'person',
        attributes: { role: 'chair' },
        option: {
          id: 'person::role=chair',
          label: 'Person · chair',
          description: 'What the person did at the meeting.',
          group: 'Person',
          keywords: ['role', 'chair'],
        },
      },
      {
        type: 'person',
        attributes: { role: 'secretary' },
        option: {
          id: 'person::role=secretary',
          label: 'Person · secretary',
          description: 'What the person did at the meeting.',
          group: 'Person',
          keywords: ['role', 'secretary'],
        },
      },
    ]);
  });

  it('does not offer the bare type when an enumerated attribute is required', () => {
    const tipos = {
      colour: {
        id: 'colour',
        nome: 'Colour',
        descricao: 'A colour.',
        formaDoId: '.*',
        declaracao: 'dispensada',
        atributos: {
          tone: {
            descricao: 'How strong.',
            valores: 'enumerados',
            aceitos: ['light', 'dark'],
            presenca: 'obrigatoria',
          },
        },
      },
    } as const;
    expect(tagOffers(tipos, labels).map(offer => offer.option.id)).toEqual([
      'colour::tone=light',
      'colour::tone=dark',
    ]);
  });
});

describe('the drawing of the types', () => {
  it('says which types of the registry the drawing does not cover', () => {
    expect(uncoveredTypes(session.modelo.tipos, INTENT_TAG_STYLES_MOCK)).toEqual([]);
    expect(uncoveredTypes(session.modelo.tipos, INCOMPLETE_TAG_STYLES_MOCK)).toEqual([
      'deadline',
      'place',
    ]);
  });

  it('names each type from the registry, unless the drawing names it', () => {
    const styles = tagStylesOf(session.modelo.tipos, {
      ...INTENT_TAG_STYLES_MOCK,
      date: { color: '#0f766e', label: 'Day' },
    });
    expect(styles.person).toEqual({ color: '#1d4ed8', label: 'Person' });
    expect(styles.date?.label).toBe('Day');
  });

  it('draws an uncovered type as the default, with its name', () => {
    const styles = tagStylesOf(session.modelo.tipos, INCOMPLETE_TAG_STYLES_MOCK);
    expect(styles.place).toEqual({ color: '#2c3f91', label: 'Place' });
  });
});

describe('from the editor to the session', () => {
  const options = { offers, tagFor: defaultTagFor };

  it('edit: writes on the stretch the edit takes', () => {
    const start = text.indexOf('boathouse');
    const attempt = attemptOf(
      session,
      { event: 'edit', edit: { start, removed: 'boathouse'.length, inserted: 'lighthouse' } },
      options
    );
    expect(attempt).toEqual({
      attempt: 'write',
      faixa: { inicio: start, fim: start + 'boathouse'.length },
      texto: 'lighthouse',
    });
    const result = applyAttempt(session, attempt as SessionAttempt);
    expect(result.resultado === 'feito' && result.sessao.estado.texto).toContain(
      'met at the lighthouse on'
    );
  });

  it('tag: marks the selection with the type chosen, the id from the text', () => {
    const choice = { option: 'place', ...span('the north lantern'), rangeId: null };
    const attempt = attemptOf(session, { event: 'tag', choice }, options);
    expect(attempt).toEqual({
      attempt: 'tag',
      faixa: stretchOf(text, 'the north lantern'),
      tag: { tipo: 'place', id: 'the_north_lantern', atributos: {} },
    });
    const result = applyAttempt(session, attempt as SessionAttempt);
    expect(result.resultado === 'feito' && result.sessao.estado.tags).toHaveLength(5);
  });

  it('tag: an option of an attribute marks with the attribute', () => {
    const choice = { option: 'person::role=chair', ...span('Lantern Keepers'), rangeId: null };
    expect(attemptOf(session, { event: 'tag', choice }, options)).toMatchObject({
      attempt: 'tag',
      tag: { tipo: 'person', id: 'lantern_keepers', atributos: { role: 'chair' } },
    });
  });

  it('tag: a text the document already cites keeps the id of the object', () => {
    const choice = { option: 'person', ...span('Tobias Reed', 2), rangeId: null };
    expect(attemptOf(session, { event: 'tag', choice }, options)).toMatchObject({
      tag: { tipo: 'person', id: 'tobias_reed' },
    });
  });

  it('tag: the project builds the tag when it gives `tagFor`', () => {
    const choice = { option: 'date', ...span('dusk'), rangeId: null };
    const attempt = attemptOf(
      session,
      { event: 'tag', choice },
      {
        offers,
        tagFor: request => ({
          tipo: request.type,
          id: `at_${request.text}`,
          atributos: request.attributes,
        }),
      }
    );
    expect(attempt).toMatchObject({ tag: { tipo: 'date', id: 'at_dusk', atributos: {} } });
  });

  it('tag on a marked tag: changes it, on the stretch of the tag', () => {
    const range = rangeAt('Mara Voss');
    const cursor = range.start + 2;
    const choice = {
      option: 'person::role=secretary',
      start: cursor,
      end: cursor,
      rangeId: range.id,
    };
    const attempt = attemptOf(session, { event: 'tag', choice }, options);
    expect(attempt).toEqual({
      attempt: 'retag',
      faixa: stretchOf(text, 'Mara Voss'),
      tag: { tipo: 'person', id: 'mara_voss', atributos: { role: 'secretary' } },
    });
    const result = applyAttempt(session, attempt as SessionAttempt);
    if (result.resultado !== 'feito') throw new Error('refused');
    expect(
      result.sessao.estado.tags.find(tag => tag.tag.id === 'mara_voss')?.tag.atributos
    ).toEqual({ role: 'secretary' });
  });

  it('the option that removes: takes the tag away and the text stays', () => {
    const range = rangeAt('12 March');
    const choice = {
      option: REMOVE_TAG_OPTION,
      start: range.start,
      end: range.end,
      rangeId: range.id,
    };
    const attempt = attemptOf(session, { event: 'tag', choice }, options);
    expect(attempt).toEqual({ attempt: 'untag', faixa: stretchOf(text, '12 March') });
    const result = applyAttempt(session, attempt as SessionAttempt);
    if (result.resultado !== 'feito') throw new Error('refused');
    expect(result.sessao.estado.texto).toBe(text);
    expect(result.sessao.estado.tags).toHaveLength(3);
  });

  it('accept and dismiss: go to the suggestion of the range', () => {
    const range = rangeAt('within 30 days');
    const id = session.estado.sugestoes[0]?.id;
    expect(attemptOf(session, { event: 'accept', range }, options)).toEqual({
      attempt: 'accept',
      id,
    });
    expect(attemptOf(session, { event: 'dismiss', range }, options)).toEqual({
      attempt: 'dismiss',
      id,
    });
    const accepted = applyAttempt(session, { attempt: 'accept', id: id ?? '' });
    expect(accepted.resultado === 'feito' && accepted.sessao.estado.sugestoes).toHaveLength(1);
    const dismissed = applyAttempt(session, { attempt: 'dismiss', id: id ?? '' });
    expect(dismissed.resultado === 'feito' && dismissed.sessao.estado.recusadas).toHaveLength(1);
  });

  it('undo and redo: are those of the session', () => {
    expect(attemptOf(session, { event: 'undo' }, options)).toEqual({ attempt: 'undo' });
    expect(attemptOf(session, { event: 'redo' }, options)).toEqual({ attempt: 'redo' });
    const undone = applyAttempt(session, { attempt: 'undo' });
    expect(undone.resultado === 'feito' && undone.sessao.estado.sugestoes).toHaveLength(1);
    const redone = undone.resultado === 'feito' && applyAttempt(undone.sessao, { attempt: 'redo' });
    expect(redone && redone.resultado === 'feito' && redone.sessao.estado.sugestoes).toHaveLength(
      2
    );
  });

  it('gives nothing for what stands for no operation', () => {
    const unknown = { option: 'nothing', ...span('dusk'), rangeId: null };
    expect(attemptOf(session, { event: 'tag', choice: unknown }, options)).toBeNull();
    const marked = rangeAt('Mara Voss');
    expect(attemptOf(session, { event: 'accept', range: marked }, options)).toBeNull();
    const remove = { option: REMOVE_TAG_OPTION, ...span('dusk'), rangeId: null };
    expect(attemptOf(session, { event: 'tag', choice: remove }, options)).toBeNull();
  });
});

describe('the refusal of the session', () => {
  it('a retag the session does not take leaves the tag as it was', () => {
    const result = applyAttempt(session, {
      attempt: 'retag',
      faixa: stretchOf(text, 'Mara Voss'),
      tag: { tipo: 'person', id: 'mara_voss', atributos: { role: 'treasurer' } },
    });
    expect(result).toMatchObject({ resultado: 'recusado', falha: { falha: 'marcacao_recusada' } });
  });

  it('says what the person tried and why it did not hold', () => {
    const attempt = {
      attempt: 'tag',
      faixa: { inicio: 3, fim: 3 },
      tag: defaultTagFor({
        type: 'date',
        attributes: {},
        text: '',
        span: { start: 3, end: 3 },
        session,
      }),
    } as const;
    const result = applyAttempt(session, attempt);
    if (result.resultado !== 'recusado') throw new Error('taken');
    expect(refusalText({ attempt, failure: result.falha }, labels)).toBe(
      'Could not tag the stretch. There is no stretch of the text selected for it.'
    );
    expect(refusalText({ attempt, failure: result.falha }, INTENT_TEXT_EDITOR_LABELS_PT_BR)).toBe(
      'Não deu para marcar o trecho. Não há um trecho do texto selecionado para isso.'
    );
  });

  it('a change that cuts a part in the middle is refused, with the reason', () => {
    const start = text.indexOf('before the tide turned.') - 40;
    const attempt = attemptOf(
      session,
      { event: 'edit', edit: { start: start - 200, removed: 220, inserted: '' } },
      { offers, tagFor: defaultTagFor }
    );
    if (attempt === null) throw new Error('no attempt');
    const result = applyAttempt(session, attempt);
    if (result.resultado !== 'recusado') throw new Error('taken');
    expect(result.falha.falha).toBe('faixa_cruza_parte');
    expect(refusalText({ attempt, failure: result.falha }, labels)).toBe(
      'Could not change the text. The stretch cuts a part of the document in the middle.'
    );
  });

  it('there is nothing to undo in a session just created', () => {
    const result = applyAttempt(EMPTY_SESSION_MOCK, { attempt: 'undo' });
    expect(result).toEqual({ resultado: 'recusado', falha: { falha: 'nada_a_desfazer' } });
  });
});
