import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  readerGuideClosableMock,
  readerGuideDetailMock,
  readerGuideMock,
  readerGuidePortugueseMock,
} from './ReaderGuide.mock';
import ReaderGuide from './ReaderGuide.vue';

describe('ReaderGuide', () => {
  it('shows the position, the label, the title and the explanation', () => {
    const wrapper = mount(ReaderGuide, {
      props: readerGuideMock,
      slots: { default: '<p>You pay each month.</p>', footer: 'This explains; the text rules.' },
    });
    expect(wrapper.find('aside').attributes('aria-label')).toBe('Guide');
    expect(wrapper.text()).toContain('2 of 5');
    expect(wrapper.find('.storytype-reader-guide__eyebrow').text()).toBe('In plain words');
    expect(wrapper.find('h2').text()).toBe('How and when you pay');
    expect(wrapper.text()).toContain('You pay each month.');
    expect(wrapper.find('footer').text()).toBe('This explains; the text rules.');
  });

  it('asks for the previous and the next item', async () => {
    const wrapper = mount(ReaderGuide, { props: readerGuideMock });
    await wrapper.find('[aria-label="Previous"]').trigger('click');
    await wrapper.find('[aria-label="Next"]').trigger('click');
    expect(wrapper.emitted('previous')).toHaveLength(1);
    expect(wrapper.emitted('next')).toHaveLength(1);
  });

  it('stops at the ends', () => {
    const first = mount(ReaderGuide, { props: { ...readerGuideMock, index: 0 } });
    expect(first.find('[aria-label="Previous"]').attributes('disabled')).toBeDefined();
    const last = mount(ReaderGuide, { props: { ...readerGuideMock, index: 4 } });
    expect(last.find('[aria-label="Next"]').attributes('disabled')).toBeDefined();
  });

  it('shows the way back from a detail, and the close button as a sheet', async () => {
    const detail = mount(ReaderGuide, { props: readerGuideDetailMock });
    await detail.find('.storytype-reader-guide__back').trigger('click');
    expect(detail.emitted('back')).toHaveLength(1);
    const sheet = mount(ReaderGuide, { props: readerGuideClosableMock });
    await sheet.find('[aria-label="Close"]').trigger('click');
    expect(sheet.emitted('close')).toHaveLength(1);
  });

  it('without a total, it has no bar', () => {
    const wrapper = mount(ReaderGuide, { props: readerGuidePortugueseMock });
    expect(wrapper.find('.storytype-reader-guide__bar').exists()).toBe(false);
    expect(wrapper.find('aside').attributes('aria-label')).toBe('Guia');
  });

  it('formats the position in any language', () => {
    const wrapper = mount(ReaderGuide, {
      props: { ...readerGuideMock, formatPosition: (c: number, t: number) => `${c} de ${t}` },
    });
    expect(wrapper.text()).toContain('2 de 5');
  });
});
