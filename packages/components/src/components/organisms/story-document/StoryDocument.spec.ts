import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  storyDocumentDraftMock,
  storyDocumentLitMock,
  storyDocumentMock,
  storyDocumentMonochromeMock,
  storyDocumentPtBrMock,
} from './StoryDocument.mock';
import StoryDocument from './StoryDocument.vue';

const sheetsOf = (wrapper: ReturnType<typeof mount>): (string | undefined)[] =>
  wrapper.findAll('[data-sheet]').map(sheet => sheet.attributes('data-sheet'));

describe('StoryDocument', () => {
  it('lays the document in sheets: cover, definitions, a chapter each and the validation', () => {
    const wrapper = mount(StoryDocument, { props: storyDocumentMock });
    expect(sheetsOf(wrapper)).toEqual(['cover', 'definitions', 'lunch', 'pantry', 'authenticity']);
    const footers = wrapper.findAll('.storytype-story-document__footer');
    expect(footers.map(footer => footer.text())).toEqual(
      [1, 2, 3, 4, 5].map(
        position => `Use cases of the Agora DinerAGD-SPE-20261222-00001Sheet ${position} of 5`
      )
    );
  });

  it('writes every story as a clause, once, with its id', () => {
    const wrapper = mount(StoryDocument, { props: storyDocumentMock });
    const clauses = wrapper.findAll('[data-reader-item]');
    expect(clauses).toHaveLength(storyDocumentMock.data.stories.length);
    expect(clauses[0]?.find('.storytype-story-document__number').text()).toBe('HU-AD-01');
    expect(clauses[0]?.findAll('[data-mark]').map(mark => mark.attributes('data-mark'))).toEqual([
      'actor',
      'surface',
      'technology',
      'system',
    ]);
  });

  it('defines the system, who acts with the cast, the technologies and the terms', () => {
    const definitions = mount(StoryDocument, { props: storyDocumentMock }).find(
      '[data-sheet="definitions"]'
    );
    expect(definitions.text()).toContain('order lunch and pay later');
    expect(definitions.text()).toContain('In the cast, Socrates: Regular who orders the lunch');
    expect(definitions.find('[data-mark="technology"]').text()).toBe('SQLite');
    expect(definitions.findAll('[data-mark="term"]').length).toBe(
      storyDocumentMock.data.glossary.length
    );
  });

  it('marks the story in focus and asks for another when picked', async () => {
    const wrapper = mount(StoryDocument, { props: storyDocumentMock });
    expect(wrapper.find('[data-reader-item="HU-AD-01"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-reader-item="HU-AD-03"]').trigger('click');
    expect(wrapper.emitted('focus')).toEqual([['HU-AD-03']]);
  });

  it('dims what is not lit and reads in plain words what has them', () => {
    const wrapper = mount(StoryDocument, { props: storyDocumentLitMock });
    const dimmed = 'storytype-story-document__clause--dimmed';
    expect(wrapper.find('[data-reader-item="HU-AD-04"]').classes()).not.toContain(dimmed);
    expect(wrapper.find('[data-reader-item="HU-AD-04"]').classes()).toContain(
      'storytype-story-document__clause--lit'
    );
    expect(wrapper.find('[data-reader-item="HU-AD-01"]').classes()).toContain(dimmed);
    expect(wrapper.find('[data-reader-item="HU-AD-04"]').text()).toContain(
      'The customer eats now and pays at the end of the month.'
    );
    expect(wrapper.find('[data-reader-item="HU-AD-03"]').text()).toContain('Cancel a served order');
  });

  it('as a draft, has no validation sheet and says so at the foot', () => {
    const wrapper = mount(StoryDocument, { props: storyDocumentDraftMock });
    expect(sheetsOf(wrapper)).toEqual(['cover', 'definitions', 'lunch', 'pantry']);
    expect(wrapper.find('.storytype-story-document__footer').text()).toContain('DRAFT');
    expect(wrapper.find('.storytype-story-document__footer').text()).toContain('Sheet 1 of 4');
  });

  it('carries the print mode', () => {
    expect(
      mount(StoryDocument, { props: storyDocumentMonochromeMock }).attributes('data-print-mode')
    ).toBe('bw');
    expect(mount(StoryDocument, { props: storyDocumentMock }).attributes('data-print-mode')).toBe(
      'color'
    );
  });

  it('leaves a place after each chapter for the editor of the project', () => {
    const wrapper = mount(StoryDocument, {
      props: storyDocumentMock,
      slots: { 'chapter-after': '<p class="editor">next</p>' },
    });
    expect(wrapper.findAll('.editor')).toHaveLength(2);
  });

  it('speaks the language of the labels', () => {
    const text = mount(StoryDocument, { props: storyDocumentPtBrMock }).text();
    expect(text).toContain('Capítulo 1');
    expect(text).toContain('Definições');
    expect(text).toContain('Folha 5 de 5');
  });
});
