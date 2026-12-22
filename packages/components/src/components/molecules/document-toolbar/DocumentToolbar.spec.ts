import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  documentToolbarMock,
  documentToolbarMonochromeMock,
  documentToolbarPtBrMock,
} from './DocumentToolbar.mock';
import DocumentToolbar from './DocumentToolbar.vue';

describe('DocumentToolbar', () => {
  it('shows the title and what the document is made of', () => {
    const wrapper = mount(DocumentToolbar, { props: documentToolbarMock });
    expect(wrapper.find('.storytype-document-toolbar__title').text()).toBe(
      'Use cases of the Agora Diner'
    );
    expect(wrapper.find('.storytype-document-toolbar__meta').text()).toBe(
      '5 sheets · A4 · version 1 · registered'
    );
  });

  it('starts in colour and asks for black and white', async () => {
    const wrapper = mount(DocumentToolbar, { props: documentToolbarMock });
    expect(wrapper.find('[data-print-mode="color"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-print-mode="bw"]').trigger('click');
    expect(wrapper.emitted('update:printMode')).toEqual([['bw']]);
  });

  it('marks the mode it is given', () => {
    const wrapper = mount(DocumentToolbar, { props: documentToolbarMonochromeMock });
    expect(wrapper.find('[data-print-mode="bw"]').attributes('aria-pressed')).toBe('true');
    expect(wrapper.find('[data-print-mode="color"]').attributes('aria-pressed')).toBe('false');
  });

  it('asks to print', async () => {
    const wrapper = mount(DocumentToolbar, { props: documentToolbarMock });
    await wrapper.find('.storytype-document-toolbar__print').trigger('click');
    expect(wrapper.emitted('print')).toHaveLength(1);
  });

  it('speaks the language of the labels', () => {
    const text = mount(DocumentToolbar, { props: documentToolbarPtBrMock }).text();
    expect(text).toContain('Preto e branco');
    expect(text).toContain('5 folhas');
  });
});
