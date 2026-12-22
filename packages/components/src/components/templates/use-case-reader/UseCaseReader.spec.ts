import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import {
  useCaseReaderBarePropsMock,
  useCaseReaderCastMapMock,
  useCaseReaderDocumentMock,
  useCaseReaderPortugueseMock,
  useCaseReaderPropsMock,
} from './UseCaseReader.mock';
import UseCaseReader from './UseCaseReader.vue';

const open = (props = useCaseReaderPropsMock, attrs: Record<string, unknown> = {}) =>
  mount(UseCaseReader, { props: { ...props, ...attrs }, attachTo: document.body });

describe('UseCaseReader', () => {
  it('opens on the production line, with the guide of the first story', () => {
    const wrapper = open();
    expect(wrapper.find('h1').text()).toBe('Use cases of the Agora Diner');
    expect(wrapper.find('[data-stage="line"]').exists()).toBe(true);
    expect(wrapper.find('[data-stage="document"]').exists()).toBe(false);
    expect(wrapper.find('.storytype-story-guide').attributes('data-story')).toBe('HU-AD-01');
    expect(wrapper.find('#HU-AD-01').exists()).toBe(true);
    wrapper.unmount();
  });

  it('lists what the stories are picked by: who acts, the cast, the technologies, the tasks', () => {
    const wrapper = open();
    expect(wrapper.findAll('.storytype-facet-list h2').map(heading => heading.text())).toEqual([
      'Who acts',
      'Characters',
      'Technologies',
      'Tasks',
    ]);
    expect(wrapper.find('[data-show-all]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('picks one thing at a time, and lets go when picked again or by "show all"', async () => {
    const wrapper = open();
    await wrapper.find('[data-facet="smtp"]').trigger('click');
    expect(wrapper.emitted('update:facet')?.at(-1)).toEqual([
      { kind: 'technology', value: 'smtp' },
    ]);
    expect(wrapper.find('[data-facet="smtp"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-facet="Cook"]').trigger('click');
    expect(wrapper.find('[data-facet="smtp"]').attributes('aria-pressed')).toBe('false');
    expect(wrapper.find('[data-facet="Cook"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-facet="Cook"]').trigger('click');
    expect(wrapper.emitted('update:facet')?.at(-1)).toEqual([null]);
    await wrapper.find('[data-facet="task-014"]').trigger('click');
    await wrapper.find('[data-show-all]').trigger('click');
    expect(wrapper.emitted('update:facet')?.at(-1)).toEqual([null]);
    wrapper.unmount();
  });

  it('moves the guide to the story of a chip', async () => {
    const wrapper = open();
    await wrapper.find('a[href="#HU-AD-03"]').trigger('click');
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual(['HU-AD-03']);
    expect(wrapper.find('.storytype-story-guide').attributes('data-story')).toBe('HU-AD-03');
    wrapper.unmount();
  });

  it('switches to the document and dims the clauses out of the pick', async () => {
    const wrapper = open();
    await wrapper.find('[data-format="document"]').trigger('click');
    expect(wrapper.emitted('update:format')).toEqual([['document']]);
    expect(wrapper.find('[data-stage="document"]').exists()).toBe(true);
    expect(wrapper.find('[data-sheet="cover"]').exists()).toBe(true);
    await wrapper.find('[data-facet="Regular"]').trigger('click');
    const dimmed = 'storytype-story-document__clause--dimmed';
    expect(wrapper.find('[data-reader-item="HU-AD-01"]').classes()).not.toContain(dimmed);
    expect(wrapper.find('[data-reader-item="HU-AD-03"]').classes()).toContain(dimmed);
    wrapper.unmount();
  });

  it('in the document, a clause moves the guide and the bar changes the print mode', async () => {
    const wrapper = open(useCaseReaderDocumentMock);
    expect(wrapper.find('.storytype-story-guide').attributes('data-story')).toBe('HU-AD-04');
    await wrapper.find('[data-reader-item="HU-AD-05"]').trigger('click');
    expect(wrapper.find('.storytype-story-guide').attributes('data-story')).toBe('HU-AD-05');
    await wrapper.find('[data-print-mode="bw"]').trigger('click');
    expect(wrapper.emitted('update:printMode')).toEqual([['bw']]);
    expect(wrapper.find('.storytype-story-document').attributes('data-print-mode')).toBe('bw');
    expect(wrapper.find('.storytype-document-toolbar__meta').text()).toBe(
      '5 sheets · A4 · Version 1 · VALID'
    );
    wrapper.unmount();
  });

  it('prints the window unless the parent listens', async () => {
    const printed = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const alone = open(useCaseReaderDocumentMock);
    await alone.find('.storytype-document-toolbar__print').trigger('click');
    expect(printed).toHaveBeenCalledTimes(1);
    alone.unmount();
    const onPrint = vi.fn();
    const listened = open(useCaseReaderDocumentMock, { onPrint });
    await listened.find('.storytype-document-toolbar__print').trigger('click');
    expect(onPrint).toHaveBeenCalledTimes(1);
    expect(printed).toHaveBeenCalledTimes(1);
    listened.unmount();
    printed.mockRestore();
  });

  it('opens the cast map over the line, and a character of it picks their stories', async () => {
    const wrapper = open();
    expect(wrapper.find('.storytype-cast-map').exists()).toBe(false);
    await wrapper.find('[data-cast-map-switch]').trigger('click');
    expect(wrapper.emitted('update:castMapOpen')).toEqual([[true]]);
    await wrapper.find('.storytype-cast-map [data-stop="plato"]').trigger('click');
    expect(wrapper.emitted('update:facet')?.at(-1)).toEqual([{ kind: 'member', value: 'plato' }]);
    expect(wrapper.find('[data-facet="plato"]').attributes('aria-pressed')).toBe('true');
    wrapper.unmount();
  });

  it('from the document, opening the cast map goes back to the line', async () => {
    const wrapper = open(useCaseReaderDocumentMock);
    await wrapper.find('[data-cast-map-switch]').trigger('click');
    expect(wrapper.find('[data-stage="line"] .storytype-cast-map').exists()).toBe(true);
    wrapper.unmount();
  });

  it('starts from the states it is given', () => {
    const wrapper = open(useCaseReaderCastMapMock);
    expect(
      wrapper.find('.storytype-cast-map [data-stop="socrates"]').attributes('aria-pressed')
    ).toBe('true');
    expect(wrapper.find('[data-show-all]').exists()).toBe(true);
    wrapper.unmount();
  });

  it('with data from before the reader, leaves out what it lacks', () => {
    const wrapper = open(useCaseReaderBarePropsMock);
    expect(wrapper.findAll('.storytype-facet-list h2').map(heading => heading.text())).toEqual([
      'Who acts',
      'Characters',
      'Tasks',
    ]);
    expect(wrapper.find('[data-cast-map-switch]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('speaks the language of the labels', () => {
    const wrapper = open(useCaseReaderPortugueseMock);
    const text = wrapper.text();
    expect(text).toContain('Linha de produção');
    expect(text).toContain('Quem age');
    expect(text).toContain('Onde está');
    wrapper.unmount();
  });

  it('keeps on the line what the view of the use cases shows: the priority order and the cast', () => {
    const wrapper = open();
    const line = wrapper.find('[data-stage="line"]');
    expect(line.find('.storytype-priority-list').exists()).toBe(true);
    expect(line.find('.storytype-cast-panel').exists()).toBe(true);
    expect(line.find('.storytype-cast-panel__pending').text()).toContain('Characters in no test');
    expect(line.find('.storytype-cast-panel__credits').text()).toContain('Socrates');
    wrapper.unmount();
  });

  it('goes to the story picked on a card of the cast', async () => {
    const wrapper = open();
    await wrapper.findComponent({ name: 'CastPanel' }).vm.$emit('go', 'HU-AD-04');
    expect(wrapper.emitted('update:focused')?.at(-1)).toEqual(['HU-AD-04']);
    wrapper.unmount();
  });
});
