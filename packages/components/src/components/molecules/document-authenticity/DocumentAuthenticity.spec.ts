import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  documentAuthenticityMock,
  documentAuthenticityPtBrMock,
  documentAuthenticitySupersededMock,
} from './DocumentAuthenticity.mock';
import DocumentAuthenticity from './DocumentAuthenticity.vue';

describe('DocumentAuthenticity', () => {
  it('shows what is needed to check the document', () => {
    const wrapper = mount(DocumentAuthenticity, { props: documentAuthenticityMock });
    const text = wrapper.text();
    expect(wrapper.find('h2').text()).toBe('Validation of authenticity');
    expect(text).toContain('AGORA-0000-0000-0001');
    expect(text).toContain('AGD-SPE-20261222-00001');
    expect(text).toContain('Integrity (SHA-256)');
    expect(text).toContain('9f2c41d07ab35e88');
    expect(wrapper.find('[data-document-status]').text()).toBe('VALID');
    expect(wrapper.find('img').attributes('alt')).toBe('Validation code');
    expect(wrapper.findAll('.storytype-document-authenticity__step')).toHaveLength(3);
  });

  it('with no image of the code and no slot, draws no box for it', () => {
    const wrapper = mount(DocumentAuthenticity, { props: documentAuthenticitySupersededMock });
    expect(wrapper.find('figure').exists()).toBe(false);
    expect(wrapper.find('[data-document-status]').text()).toBe('SUPERSEDED');
  });

  it('takes the code from the slot', () => {
    const wrapper = mount(DocumentAuthenticity, {
      props: documentAuthenticitySupersededMock,
      slots: { code: '<svg class="drawn" />' },
    });
    expect(wrapper.find('figure .drawn').exists()).toBe(true);
  });

  it('speaks the language of the labels', () => {
    const text = mount(DocumentAuthenticity, { props: documentAuthenticityPtBrMock }).text();
    expect(text).toContain('Validação de autenticidade');
    expect(text).toContain('Confira a chave');
  });
});
