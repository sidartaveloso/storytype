import type { SessaoDeEscrita } from '@prisma-intent/writing';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INTENT_TEXT_EDITOR_LABELS as T } from '../../../utils/intent-labels';
import type { SessionRefusal } from '../../../utils/session-translation';
import {
  generateMockData,
  intentTextEditorEmptyMock,
  intentTextEditorMock,
  intentTextEditorPortugueseMock,
  intentTextEditorUncoveredMock,
  MINUTES_SESSION_MOCK,
  stretchOf,
} from './IntentTextEditor.mock';
import type { IntentTextEditorExposed, IntentTextEditorProps } from './IntentTextEditor.types';
import IntentTextEditor from './IntentTextEditor.vue';

const BASE = 'storytype-tagged-text-editor';
const TEXT = MINUTES_SESSION_MOCK.estado.texto;

/** The editor with a host that keeps the session, as a project would with `v-model:session`. */
function mountEditor(props: IntentTextEditorProps = intentTextEditorMock) {
  const w = mount(IntentTextEditor, {
    props: {
      ...props,
      'onUpdate:session': (session: SessaoDeEscrita) => w.setProps({ session }),
    },
    attachTo: document.body,
  });
  return w;
}

type Editor = ReturnType<typeof mountEditor>;

const areaOf = (w: Editor) => w.get('textarea').element as HTMLTextAreaElement;
const sessionOf = (w: Editor) => w.props('session');
const refusals = (w: Editor) => (w.emitted('refusal') ?? []).map(([r]) => r as SessionRefusal);

async function select(w: Editor, start: number, end: number = start) {
  const area = areaOf(w);
  area.focus();
  area.setSelectionRange(start, end);
  await w.get('textarea').trigger('keyup');
}

async function selectStretch(w: Editor, stretch: string, occurrence = 1) {
  const { inicio, fim } = stretchOf(areaOf(w).value, stretch, occurrence);
  await select(w, inicio, fim);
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

/** Opens the tag box at the cursor and uses one of its options. */
async function choose(w: Editor, label: string) {
  await press(w, ' ', { ctrlKey: true });
  const option = w
    .findAll('[role="option"]')
    .find(found => found.get('.storytype-tag-picker__label').text() === label);
  if (option === undefined) throw new Error(`The box does not offer "${label}"`);
  await option.trigger('mousedown');
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('IntentTextEditor', () => {
  it('shows the text of the session in the editor underneath', () => {
    const w = mountEditor();
    expect(areaOf(w).value).toBe(TEXT);
    expect(areaOf(w).getAttribute('lang')).toBe('en');
    w.unmount();
  });

  it('draws the tags marked and the suggestions dotted', () => {
    const w = mountEditor();
    const marked = w.findAll(`.${BASE}__tag:not(.${BASE}__tag--suggested)`).map(tag => tag.text());
    const suggested = w.findAll(`.${BASE}__tag--suggested`).map(tag => tag.text());
    expect(marked).toEqual(['the boathouse', '12 March', 'Mara Voss', 'Tobias Reed']);
    expect(suggested).toEqual(['within 30 days', 'Tobias Reed']);
    w.unmount();
  });

  it('shows each part in the gutter with the result of its conference', () => {
    const w = mountEditor();
    const chips = w.findAll('.storytype-text-gutter__chip');
    expect(chips.map(chip => chip.text())).toEqual(['✓ 1', '✗ 2', '? 3']);
    expect(w.get('.storytype-text-gutter').attributes('aria-label')).toBe('Parts of the document');
    expect(chips[1]?.attributes('aria-label')).toContain(
      'Decisions (decisions): not fulfilled. Missing: Person. Missing: Deadline.'
    );
    w.unmount();
  });

  it('lists the parts of the model the text does not have', () => {
    const w = mountEditor();
    const absent = w.get('[data-notice="absent-parts"]');
    expect(absent.text()).toContain(T.absentParts);
    expect(absent.findAll('li')).toHaveLength(1);
    expect(absent.text()).toContain('Signatures (signatures): not fulfilled.');
    w.unmount();

    const empty = mountEditor(intentTextEditorEmptyMock);
    expect(empty.findAll('[data-notice="absent-parts"] li')).toHaveLength(4);
    empty.unmount();
  });

  it('what the person types is written on the session', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('boathouse'));
    await type(w, 'old ');
    expect(sessionOf(w).estado.texto).toContain('at the old boathouse on');
    expect(areaOf(w).value).toBe(sessionOf(w).estado.texto);
    expect(w.emitted('update:session')).toHaveLength(1);
    w.unmount();
  });

  it('the tag box offers the types of the registry and marks the selection', async () => {
    const w = mountEditor();
    await selectStretch(w, 'the north lantern');
    await press(w, ' ', { ctrlKey: true });
    expect(
      w.findAll('[role="option"] .storytype-tag-picker__label').map(option => option.text())
    ).toEqual(['Person', 'Date', 'Deadline', 'Place', 'Person · chair', 'Person · secretary']);
    await press(w, 'Escape');
    await choose(w, 'Place');
    expect(sessionOf(w).estado.tags.map(({ tag }) => tag.id)).toContain('the_north_lantern');
    w.unmount();
  });

  it('on a marked tag, the box also takes the tag away', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('12 March') + 2);
    await choose(w, T.removeTag);
    expect(sessionOf(w).estado.tags.map(({ tag }) => tag.tipo)).toEqual([
      'place',
      'person',
      'person',
    ]);
    expect(sessionOf(w).estado.texto).toBe(TEXT);
    w.unmount();
  });

  it('on a marked tag, another option changes it', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('Mara Voss') + 2);
    await choose(w, 'Person · secretary');
    expect(
      sessionOf(w).estado.tags.find(({ tag }) => tag.id === 'mara_voss')?.tag.atributos
    ).toEqual({ role: 'secretary' });
    w.unmount();
  });

  it('the project builds the tag when it gives `tagFor`', async () => {
    const w = mountEditor({
      ...intentTextEditorMock,
      tagFor: ({ type, attributes }) => ({
        tipo: type,
        id: 'north_lantern',
        atributos: attributes,
      }),
    });
    await selectStretch(w, 'the north lantern');
    await choose(w, 'Place');
    expect(sessionOf(w).estado.tags.map(({ tag }) => tag.id)).toContain('north_lantern');
    w.unmount();
  });

  it('Tab on a suggestion accepts it, and the part it fulfils says so', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('within 30 days') + 2);
    await press(w, 'Tab');
    await select(w, TEXT.indexOf('Tobias Reed', TEXT.indexOf('30 days')) + 2);
    await press(w, 'Tab');
    expect(sessionOf(w).estado.sugestoes).toEqual([]);
    expect(w.findAll('.storytype-text-gutter__chip').map(chip => chip.text())).toEqual([
      '✓ 1',
      '✓ 2',
      '? 3',
    ]);
    w.unmount();
  });

  it('Esc on a suggestion dismisses it', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('within 30 days') + 2);
    await press(w, 'Escape');
    expect(sessionOf(w).estado.sugestoes).toHaveLength(1);
    expect(sessionOf(w).estado.recusadas).toHaveLength(1);
    w.unmount();
  });

  it('undo and redo are those of the session', async () => {
    const w = mountEditor();
    await press(w, 'z', { ctrlKey: true });
    expect(sessionOf(w).estado.sugestoes).toHaveLength(1);
    await press(w, 'y', { ctrlKey: true });
    expect(sessionOf(w).estado.sugestoes).toHaveLength(2);
    w.unmount();
  });

  it('shows the refusal of the session: what was tried and why', async () => {
    const w = mountEditor();
    await selectStretch(w, 'Mara Voss took');
    await choose(w, 'Date');
    const refusal = w.get('[data-notice="refusal"]');
    expect(refusal.attributes('role')).toBe('alert');
    expect(refusal.text()).toContain(
      'Could not tag the stretch. Part of this stretch already has a tag.'
    );
    expect(refusals(w)).toHaveLength(1);
    expect(refusals(w)[0]).toMatchObject({
      attempt: { attempt: 'tag' },
      failure: { falha: 'tag_sobreposta' },
    });
    expect(w.emitted('update:session')).toBeUndefined();
    expect(sessionOf(w).estado.tags).toHaveLength(4);
    w.unmount();
  });

  it('a text the session does not take goes back to what it was', async () => {
    const w = mountEditor();
    const start = TEXT.indexOf('Mara Voss took');
    await select(w, start, TEXT.indexOf('The oil is bought'));
    await type(w, '');
    expect(w.get('[data-notice="refusal"]').text()).toContain(
      'Could not change the text. The stretch cuts a part of the document in the middle.'
    );
    expect(areaOf(w).value).toBe(TEXT);
    w.unmount();
  });

  it('the refusal goes away with the next thing the session takes, or when it is closed', async () => {
    const w = mountEditor();
    await press(w, 'y', { ctrlKey: true });
    expect(w.get('[data-notice="refusal"]').text()).toContain('There is nothing to redo.');
    await w.get('[data-action="close-refusal"]').trigger('click');
    expect(w.find('[data-notice="refusal"]').exists()).toBe(false);

    await press(w, 'y', { ctrlKey: true });
    expect(w.find('[data-notice="refusal"]').exists()).toBe(true);
    await press(w, 'z', { ctrlKey: true });
    expect(w.find('[data-notice="refusal"]').exists()).toBe(false);

    await press(w, 'y', { ctrlKey: true });
    await press(w, 'y', { ctrlKey: true });
    expect(w.find('[data-notice="refusal"]').exists()).toBe(true);
    (w.vm as unknown as IntentTextEditorExposed).closeRefusal();
    await w.vm.$nextTick();
    expect(w.find('[data-notice="refusal"]').exists()).toBe(false);
    w.unmount();
  });

  it('says which types of the model the drawing does not cover', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const w = mountEditor(intentTextEditorUncoveredMock);
    expect(w.emitted('uncovered')).toEqual([[['deadline', 'place']]]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Missing: deadline, place.'));
    w.unmount();

    const covered = mountEditor();
    expect(covered.emitted('uncovered')).toBeUndefined();
    covered.unmount();
  });

  it('names each type from the registry of the model', async () => {
    const w = mountEditor();
    await select(w, TEXT.indexOf('within 30 days') + 2);
    expect(w.get(`.${BASE}__seal`).text()).toBe('Deadline');
    w.unmount();
  });

  it('read only: nothing goes to the session', async () => {
    const w = mountEditor({ ...intentTextEditorMock, readonly: true });
    await press(w, 'z', { ctrlKey: true });
    await select(w, TEXT.indexOf('within 30 days') + 2);
    await press(w, 'Tab');
    expect(w.emitted('update:session')).toBeUndefined();
    expect(w.emitted('refusal')).toBeUndefined();
    w.unmount();
  });

  it('speaks Brazilian Portuguese with its labels and a model in that language', async () => {
    const w = mountEditor(intentTextEditorPortugueseMock);
    expect(w.get('[data-notice="absent-parts"]').text()).toContain(
      'Assinaturas (signatures): não cumprida. O texto não tem esta parte.'
    );
    await press(w, 'y', { ctrlKey: true });
    expect(w.get('[data-notice="refusal"]').text()).toContain(
      'Não deu para refazer. Não há o que refazer.'
    );
    expect(w.get('[data-action="close-refusal"]').text()).toBe('Fechar');
    w.unmount();
  });

  it('repasses where the cursor went', async () => {
    const w = mountEditor();
    await select(w, 4, 9);
    expect(w.emitted('select')?.at(-1)).toEqual([{ start: 4, end: 9 }]);
    w.unmount();
  });

  it('generateMockData gives the props, the models and the emits of the component', () => {
    const data = generateMockData();
    expect(data.props.session).toBe(MINUTES_SESSION_MOCK);
    expect(data.models.session).toBe(data.props.session);
  });
});
