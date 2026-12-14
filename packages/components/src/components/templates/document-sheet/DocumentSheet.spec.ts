import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  documentSheetMock,
  documentSheetNoDeskMock,
  documentSheetPortugueseMock,
  generateMockData,
} from './DocumentSheet.mock';
import { DOCUMENT_SHEET_LABELS, DOCUMENT_SHEET_LABELS_PT_BR } from './DocumentSheet.types';
import DocumentSheet from './DocumentSheet.vue';

describe('DocumentSheet', () => {
  it('draws the sheet as a named article on its desk', () => {
    const wrapper = mount(DocumentSheet, { props: documentSheetMock });
    const sheet = wrapper.get('article');
    expect(sheet.attributes('aria-label')).toBe(DOCUMENT_SHEET_LABELS.sheet);
    expect(wrapper.classes()).toContain('storytype-document-sheet--desk');
    expect(wrapper.classes()).not.toContain('storytype-document-sheet--scroll');
  });

  it('puts whatever comes in the slot on the sheet, an editable area included', () => {
    const wrapper = mount(DocumentSheet, {
      slots: { default: '<textarea aria-label="Text">Typed here</textarea>' },
    });
    const area = wrapper.get('article textarea');
    expect((area.element as HTMLTextAreaElement).value).toBe('Typed here');
  });

  it('leaves only the sheet when the host has its own background', () => {
    const wrapper = mount(DocumentSheet, { props: documentSheetNoDeskMock });
    expect(wrapper.classes()).not.toContain('storytype-document-sheet--desk');
    expect(wrapper.find('article').exists()).toBe(true);
  });

  it('scrolls inside the desk when asked', () => {
    const wrapper = mount(DocumentSheet, { props: { scroll: true } });
    expect(wrapper.classes()).toContain('storytype-document-sheet--scroll');
    // The keyboard reaches the desk that scrolls, even with nothing focusable on the sheet.
    expect(wrapper.attributes('tabindex')).toBe('0');
    expect(mount(DocumentSheet).attributes('tabindex')).toBeUndefined();
  });

  it('takes the texts in another language, and one text at a time', () => {
    const portuguese = mount(DocumentSheet, { props: documentSheetPortugueseMock });
    expect(portuguese.get('article').attributes('aria-label')).toBe(
      DOCUMENT_SHEET_LABELS_PT_BR.sheet
    );
    const named = mount(DocumentSheet, { props: { labels: { sheet: 'Minutes' } } });
    expect(named.get('article').attributes('aria-label')).toBe('Minutes');
  });

  it('the mock data has the shape of the component', () => {
    const { props, models, emits } = generateMockData();
    expect(props).toEqual(documentSheetMock);
    expect(models).toEqual({});
    expect(emits).toEqual({});
  });
});
