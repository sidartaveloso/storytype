import type { SessaoDeEscrita } from '@prisma-intent/writing';
import type { Meta, StoryObj } from '@storybook/vue3';
import { DocumentSheet } from '@storytype/components';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';
import { shallowRef } from 'vue';
import { responsive } from '../../../../../components/.storybook/responsive';
import { INTENT_TEXT_EDITOR_LABELS as T } from '../../../utils/intent-labels';
import {
  generateMockData,
  intentTextEditorEmptyMock,
  intentTextEditorPortugueseMock,
  intentTextEditorUncoveredMock,
  MINUTES_SESSION_MOCK,
  MINUTES_SESSION_PT_BR_MOCK,
  stretchOf,
} from './IntentTextEditor.mock';
import type { IntentTextEditorProps } from './IntentTextEditor.types';
import IntentTextEditor from './IntentTextEditor.vue';

const BASE = 'storytype-tagged-text-editor';
const TEXT = MINUTES_SESSION_MOCK.estado.texto;
const TEXT_PT_BR = MINUTES_SESSION_PT_BR_MOCK.estado.texto;

type Args = IntentTextEditorProps & { 'onUpdate:session'?: (session: SessaoDeEscrita) => void };

/**
 * The editor with a host that keeps the session, as a project would. The
 * session is a value with its own methods: it is kept in a `shallowRef`, so
 * that Vue does not wrap it.
 */
const renderEditor = (args: Args, host: { onSheet?: boolean } = {}) => ({
  components: { IntentTextEditor, DocumentSheet },
  setup() {
    const session = shallowRef(args.session);
    const onSession = (next: SessaoDeEscrita) => {
      session.value = next;
      args['onUpdate:session']?.(next);
    };
    return { args, session, onSession, onSheet: host.onSheet === true };
  },
  template: `<component :is="onSheet ? 'DocumentSheet' : 'div'">
    <IntentTextEditor v-bind="args" :session="session" @update:session="onSession" />
  </component>`,
});

/**
 * IntentTextEditor — the editor of a document written by intention.
 *
 * Objective: write a document whose model says which parts it has and what
 * each one promises, and see, while writing, whether each part keeps its
 * promise. The session and the model are those of `@prisma-intent/writing`;
 * the editor underneath is the `TaggedTextEditor`.
 */
const meta: Meta<typeof IntentTextEditor> = {
  title: '03 - Organisms/IntentTextEditor',
  component: IntentTextEditor,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'From the package `@storytype/intent-editor`, apart from `@storytype/components` so ' +
            'that the library does not depend on PRISMA Intent. It takes a writing session of ' +
            '`@prisma-intent/writing` and shows it in the `TaggedTextEditor`. The project gives ' +
            'two things: the session (the model of the document comes in `session.modelo`) and ' +
            'how each type of tag is drawn (`tagStyles`).',
          '### Installation',
          '```bash\npnpm add @storytype/intent-editor @storytype/components @prisma-intent/writing @prisma-intent/core\n```',
          'The four of them and `vue` are peers: the session is created by the project, with ' +
            'its own copy of the library.',
          '### Usage',
          [
            '```vue',
            '<script setup lang="ts">',
            "import '@storytype/components/styles';",
            "import '@storytype/intent-editor/styles';",
            "import { criarSessao } from '@prisma-intent/writing';",
            "import type { TagStyleMap } from '@storytype/components';",
            "import { IntentTextEditor } from '@storytype/intent-editor';",
            "import { shallowRef } from 'vue';",
            "import { model } from './model';",
            '',
            '// The session is a value with its own methods: keep it in a shallowRef.',
            'const session = shallowRef(criarSessao(model));',
            '',
            '// One entry per type of `model.tipos`.',
            'const tagStyles: TagStyleMap = {',
            "  person: { color: '#1d4ed8' },",
            "  date: { color: '#0f766e', stroke: 'dashed' },",
            '};',
            '</script>',
            '',
            '<template>',
            '  <IntentTextEditor v-model:session="session" :tag-styles="tagStyles" lang="en" />',
            '</template>',
            '```',
          ].join('\n'),
          'Two style sheets: that of the editor underneath and that of this package. For ' +
            'Brazilian Portuguese, pass `INTENT_TEXT_EDITOR_LABELS_PT_BR` as `labels`; the names ' +
            'of the types and of the parts come from the registries of the model.',
          '### What it shows',
          [
            '| From the session | In the editor |',
            '| --- | --- |',
            '| `estado.texto` | the text |',
            '| `estado.tags` | marked ranges |',
            '| `estado.sugestoes` | suggestions: `Tab` marks, `Esc` dismisses |',
            '| `estado.partes` and `conferir()` | a chip in the gutter for each part: `✓` fulfilled, `✗` not fulfilled, `?` to be confirmed; its description says what is missing or exceeding |',
            '| parts of the model the text does not have | a list under the text |',
            '| `modelo.tipos` | the options of the tag box: each type and each value an enumerated attribute accepts |',
          ].join('\n'),
          '### What the person does',
          [
            '| In the editor | Operation of the session |',
            '| --- | --- |',
            '| types | `escrever` |',
            '| chooses a tag for a selection | `marcar` |',
            '| chooses another tag on a marked one | `desmarcar` and `marcar` (two undo steps) |',
            '| chooses "Remove the tag" | `desmarcar` |',
            '| `Tab` / `Esc` on a suggestion | `aceitar` / `recusar` |',
            '| undo / redo | `desfazer` / `refazer` |',
          ].join('\n'),
          'An operation the session takes is emitted as `update:session`, with the next ' +
            'session. One it refuses is shown under the text, with what was tried and why, and ' +
            'emitted as `refusal`; the session stays as it was. `uncovered` says which types of ' +
            'the model `tagStyles` forgot.',
          '### The id of a tag',
          'The tag box chooses the type; the id comes from `tagFor`. Without it ' +
            '(`defaultTagFor`), the id is that of the object of the same type the document ' +
            'already cites with the same text or, with none, the text in lower case, without ' +
            'accents and with `_` in the place of what is not a letter or a digit. The session ' +
            'does not check the id against the `formaDoId` of the type: a project that needs it ' +
            'gives `tagFor`.',
          '### In these stories',
          'The made-up model is the minutes of a meeting: four types of tag (person, with the ' +
            'role as an enumerated attribute, date, deadline and place) and four parts, of ' +
            'which the text has three, one of each result. The host keeps the session in a ' +
            '`shallowRef`.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: {
    // Values with methods or functions: the panel of controls cannot edit them.
    session: { control: false },
    tagFor: { control: false },
    labels: { control: false },
    shortcuts: { control: false },
    gutter: { control: 'inline-radio', options: ['paragraphs', 'lines', 'none'] },
    gutterReveal: { control: 'inline-radio', options: ['auto', 'always', 'on-scroll'] },
  },
  args: {
    ...generateMockData().props,
    'onUpdate:session': fn(),
    onRefusal: fn(),
    onUncovered: fn(),
    onSelect: fn(),
    onAnnounce: fn(),
  },
  render: args => renderEditor(args as Args),
} satisfies Meta<typeof IntentTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

const areaOf = (root: HTMLElement): HTMLTextAreaElement => {
  const area = root.querySelector('textarea');
  if (!area) throw new Error('No typing area');
  return area;
};

const chipsOf = (root: HTMLElement): string[] =>
  Array.from(root.querySelectorAll<HTMLElement>('.storytype-text-gutter__chip')).map(
    chip => chip.textContent?.trim() ?? ''
  );

const drawn = (root: HTMLElement, selector: string): string[] =>
  Array.from(root.querySelectorAll<HTMLElement>(selector)).map(tag => tag.textContent ?? '');

const noticeOf = (root: HTMLElement, notice: string): HTMLElement | null =>
  root.querySelector<HTMLElement>(`[data-notice="${notice}"]`);

const lastSession = (args: Story['args']): SessaoDeEscrita => {
  const calls = (args?.['onUpdate:session'] as ReturnType<typeof fn>).mock.calls;
  return calls[calls.length - 1]?.[0] as SessaoDeEscrita;
};

/** Puts the cursor (or a selection) in the area, as the keyboard or the mouse would. */
async function select(root: HTMLElement, start: number, end: number = start) {
  const area = areaOf(root);
  area.focus();
  area.setSelectionRange(start, end);
  await fireEvent.keyUp(area);
}

async function selectStretch(root: HTMLElement, text: string, stretch: string, occurrence = 1) {
  const { inicio, fim } = stretchOf(text, stretch, occurrence);
  await select(root, inicio, fim);
}

const OPEN_PICKER = '{Control>} {/Control}';

/** Opens the tag box at the cursor and waits for its field to take the focus. */
async function openPicker(root: HTMLElement) {
  await userEvent.keyboard(OPEN_PICKER);
  const field = await waitFor(() => {
    const combobox = root.querySelector<HTMLInputElement>('[role="combobox"]');
    if (!combobox) throw new Error('The tag box did not open');
    return combobox;
  });
  await waitFor(() => expect(document.activeElement).toBe(field));
}

const optionsOf = (root: HTMLElement): string[] =>
  drawn(root, '[role="option"] .storytype-tag-picker__label');

/**
 * The minutes as the session has them: four tags, two suggestions and three
 * parts in the gutter, one of each result. The signatures, which the model
 * declares and the text does not have, are listed under the text.
 */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(areaOf(canvasElement).value).toBe(TEXT);
    await expect(drawn(canvasElement, `.${BASE}__tag:not(.${BASE}__tag--suggested)`)).toEqual([
      'the boathouse',
      '12 March',
      'Mara Voss',
      'Tobias Reed',
    ]);
    await expect(drawn(canvasElement, `.${BASE}__tag--suggested`)).toEqual([
      'within 30 days',
      'Tobias Reed',
    ]);
    // Never colour alone: each result has its own sign in the chip.
    await expect(chipsOf(canvasElement)).toEqual(['✓ 1', '✗ 2', '? 3']);
    await expect(noticeOf(canvasElement, 'absent-parts')?.textContent).toContain(
      'Signatures (signatures): not fulfilled. The text does not have this part.'
    );
    await expect(noticeOf(canvasElement, 'refusal')).toBeNull();
  },
};

/** What the person types is written on the session, and the tags move along. */
export const Typing: Story = {
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, TEXT.indexOf('boathouse'));
    await userEvent.keyboard('old ');
    await waitFor(() => expect(areaOf(canvasElement).value).toContain('at the old boathouse on'));
    await expect(lastSession(args).estado.texto).toBe(areaOf(canvasElement).value);
    // What is typed inside a tag is of the tag: the place grew with it.
    const { texto, tags } = lastSession(args).estado;
    await expect(texto.slice(tags[0]?.faixa.inicio, tags[0]?.faixa.fim)).toBe('the old boathouse');
    await expect(drawn(canvasElement, `.${BASE}__tag--dashed`).join('')).toBe('the old boathouse');
  },
};

/**
 * The tag box offers what the registry of types has: each type and, under it,
 * each value its enumerated attribute accepts. The choice marks the selection
 * on the session.
 */
export const Tagging: Story = {
  play: async ({ canvasElement, args }) => {
    await selectStretch(canvasElement, TEXT, 'Lantern Keepers');
    await openPicker(canvasElement);
    await expect(optionsOf(canvasElement)).toEqual([
      'Person',
      'Date',
      'Deadline',
      'Place',
      'Person · chair',
      'Person · secretary',
    ]);
    await userEvent.keyboard('secretary{Enter}');
    await waitFor(() => expect(canvasElement.querySelector('[role="combobox"]')).toBeNull());
    await expect(lastSession(args).estado.tags[0]?.tag).toEqual({
      tipo: 'person',
      id: 'lantern_keepers',
      atributos: { role: 'secretary' },
    });
    await expect(drawn(canvasElement, `.${BASE}__tag--solid`)).toContain('Lantern Keepers');
  },
};

/** On a marked tag, the box also offers to take it away: the text stays. */
export const RemovingATag: Story = {
  name: 'Removing a tag',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, TEXT.indexOf('12 March') + 2);
    await openPicker(canvasElement);
    await expect(optionsOf(canvasElement)).toContain(T.removeTag);
    await userEvent.keyboard('remove{Enter}');
    await waitFor(() => expect(drawn(canvasElement, `.${BASE}__tag`)).not.toContain('12 March'));
    await expect(lastSession(args).estado.texto).toBe(TEXT);
    // The opening promised a date: without it, the part is not fulfilled any more.
    await waitFor(() => expect(chipsOf(canvasElement)).toEqual(['✗ 1', '✗ 2', '? 3']));
  },
};

/**
 * Tab on each suggestion marks it. The decisions promised a person and a
 * deadline: with both marked, the part is fulfilled, and the gutter says so.
 */
export const FulfillingAPart: Story = {
  name: 'Fulfilling a part',
  play: async ({ canvasElement, args }) => {
    await expect(chipsOf(canvasElement)).toEqual(['✓ 1', '✗ 2', '? 3']);
    await select(canvasElement, TEXT.indexOf('within 30 days') + 2);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-card="suggestion"]')).not.toBeNull()
    );
    await userEvent.keyboard('{Tab}');
    await waitFor(() => expect(lastSession(args)?.estado.sugestoes).toHaveLength(1));
    await select(canvasElement, stretchOf(TEXT, 'Tobias Reed', 2).inicio + 2);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-card="suggestion"]')).not.toBeNull()
    );
    await userEvent.keyboard('{Tab}');
    await waitFor(() => expect(chipsOf(canvasElement)).toEqual(['✓ 1', '✓ 2', '? 3']));
    await expect(drawn(canvasElement, `.${BASE}__tag--suggested`)).toEqual([]);
  },
};

/**
 * The session refuses a tag over a stretch that already has one. The editor
 * says what was tried and why it did not hold, the session stays as it was,
 * and the notice can be closed.
 */
export const Refused: Story = {
  play: async ({ canvasElement, args }) => {
    await selectStretch(canvasElement, TEXT, 'Mara Voss took the chair');
    await openPicker(canvasElement);
    await userEvent.keyboard('date{Enter}');
    const refusal = await waitFor(() => {
      const found = noticeOf(canvasElement, 'refusal');
      if (!found) throw new Error('The refusal is not shown');
      return found;
    });
    await expect(refusal.getAttribute('role')).toBe('alert');
    await expect(refusal.textContent).toContain(
      'Could not tag the stretch. Part of this stretch already has a tag.'
    );
    await expect(args.onRefusal).toHaveBeenCalledWith(
      expect.objectContaining({ failure: expect.objectContaining({ falha: 'tag_sobreposta' }) })
    );
    await expect(args['onUpdate:session']).not.toHaveBeenCalled();
    await expect(drawn(canvasElement, `.${BASE}__tag`)).toHaveLength(6);
  },
};

/** A change that cuts a part of the document in the middle is refused: the text goes back. */
export const RefusedChange: Story = {
  name: 'Refused change',
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, TEXT.indexOf('Mara Voss took'), TEXT.indexOf('The oil is bought'));
    await userEvent.keyboard('{Backspace}');
    await waitFor(() =>
      expect(noticeOf(canvasElement, 'refusal')?.textContent).toContain(
        'Could not change the text. The stretch cuts a part of the document in the middle.'
      )
    );
    await waitFor(() => expect(areaOf(canvasElement).value).toBe(TEXT));
    await expect(args['onUpdate:session']).not.toHaveBeenCalled();
    const close = canvasElement.querySelector<HTMLButtonElement>('[data-action="close-refusal"]');
    await userEvent.click(close as HTMLButtonElement);
    await waitFor(() => expect(noticeOf(canvasElement, 'refusal')).toBeNull());
  },
};

/** Undo and redo are those of the session: the last thing it took goes and comes back. */
export const UndoAndRedo: Story = {
  name: 'Undo and redo',
  play: async ({ canvasElement }) => {
    await select(canvasElement, 0);
    await userEvent.keyboard('{Control>}z{/Control}');
    await waitFor(() =>
      expect(drawn(canvasElement, `.${BASE}__tag--suggested`)).toEqual(['within 30 days'])
    );
    await userEvent.keyboard('{Control>}y{/Control}');
    await waitFor(() => expect(drawn(canvasElement, `.${BASE}__tag--suggested`)).toHaveLength(2));
  },
};

/** A sheet still blank: every part of the model is listed as absent. */
export const Empty: Story = {
  args: intentTextEditorEmptyMock,
  play: async ({ canvasElement }) => {
    await expect(areaOf(canvasElement).value).toBe('');
    await expect(
      noticeOf(canvasElement, 'absent-parts')?.querySelectorAll('li') ?? []
    ).toHaveLength(4);
  },
};

/**
 * The drawing forgot two types of the model. The editor says which, by
 * `uncovered`, and draws them as the default, with the name of the registry.
 */
export const UncoveredTypes: Story = {
  name: 'Uncovered types',
  args: intentTextEditorUncoveredMock,
  play: async ({ canvasElement, args }) => {
    await expect(args.onUncovered).toHaveBeenCalledWith(['deadline', 'place']);
    const place = canvasElement.querySelector<HTMLElement>(`.${BASE}__tag--solid`);
    await expect(place?.textContent).toBe('the boathouse');
  },
};

/** To read and to walk: nothing goes to the session. */
export const Readonly: Story = {
  args: { readonly: true },
  play: async ({ canvasElement, args }) => {
    await select(canvasElement, TEXT.indexOf('within 30 days') + 2);
    await userEvent.keyboard('{Tab}');
    await expect(args['onUpdate:session']).not.toHaveBeenCalled();
    await expect(chipsOf(canvasElement)).toEqual(['✓ 1', '✗ 2', '? 3']);
  },
};

/**
 * O documento, o modelo e todos os textos em português: os nomes dos tipos e
 * das partes vêm dos registros do modelo, e os avisos, de
 * `INTENT_TEXT_EDITOR_LABELS_PT_BR`.
 */
export const Portuguese: Story = {
  args: intentTextEditorPortugueseMock,
  play: async ({ canvasElement }) => {
    await expect(areaOf(canvasElement).value).toBe(TEXT_PT_BR);
    await expect(noticeOf(canvasElement, 'absent-parts')?.textContent).toContain(
      'Assinaturas (signatures): não cumprida. O texto não tem esta parte.'
    );
    await selectStretch(canvasElement, TEXT_PT_BR, 'Mara Voss presidiu');
    await openPicker(canvasElement);
    await expect(optionsOf(canvasElement)).toEqual([
      'Pessoa',
      'Data',
      'Prazo',
      'Lugar',
      'Pessoa · presidente',
      'Pessoa · secretário',
    ]);
    await userEvent.keyboard('data{Enter}');
    await waitFor(() =>
      expect(noticeOf(canvasElement, 'refusal')?.textContent).toContain(
        'Não deu para marcar o trecho. Parte deste trecho já tem uma tag.'
      )
    );
  },
};

/** On the sheet of a document, as a project would show it. */
export const OnTheSheet: Story = {
  name: 'On the sheet',
  render: args => renderEditor(args as Args, { onSheet: true }),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.storytype-document-sheet')).not.toBeNull();
    await waitFor(() => expect(chipsOf(canvasElement)).toEqual(['✓ 1', '✗ 2', '? 3']));
  },
};

/**
 * Responsive — the editor at a phone, a tablet and a desktop width, one under
 * the other (§9.6 of the standard). On the phone the gutter gives its place to
 * the text and comes back with a scroll; the notices keep the whole width.
 */
const sideBySide = responsive(args => renderEditor(args as Args));

export const Responsive: Story = {
  ...sideBySide,
  parameters: {
    ...sideBySide.parameters,
    a11y: {
      config: {
        rules: [
          /**
           * An artefact of this story, not a debt: it draws the same document
           * three times on one page, so the list of parts and the strip of
           * notices show three times with the same name. On a real page there
           * is one of each. Only this rule is off, and only here.
           */
          { id: 'landmark-unique', enabled: false },
        ],
      },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('textarea')).toHaveLength(3);
    await expect(canvasElement.querySelectorAll('[data-notice="absent-parts"]')).toHaveLength(3);
  },
};
