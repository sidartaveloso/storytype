import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  documentCoverDraftMock,
  documentCoverMock,
  documentCoverPtBrMock,
  documentCoverRevokedMock,
} from './DocumentCover.mock';
import DocumentCover from './DocumentCover.vue';

describe('DocumentCover', () => {
  it('shows the title and the registration of the version', () => {
    const wrapper = mount(DocumentCover, { props: documentCoverMock });
    expect(wrapper.find('h2').text()).toBe('Use cases of the Agora Diner');
    expect(wrapper.find('[data-document-status]').text()).toBe('REGISTERED DOCUMENT');
    const text = wrapper.text();
    expect(text).toContain('AGD-SPE-20261222-00001');
    expect(text).toContain('AGORA-0000-0000-0001');
    expect(text).toContain('22/12/2026');
    expect(text).toContain('11 stories in 2 chapters');
  });

  it('with no registration, says draft and shows no key', () => {
    const wrapper = mount(DocumentCover, { props: documentCoverDraftMock });
    expect(wrapper.find('[data-document-status]').text()).toBe('DRAFT');
    expect(wrapper.text()).not.toContain('Validation key');
    expect(wrapper.text()).toContain('11 stories in 2 chapters');
  });

  it('says when the version no longer stands', () => {
    const badge = mount(DocumentCover, { props: documentCoverRevokedMock }).find(
      '[data-document-status]'
    );
    expect(badge.text()).toBe('REVOKED');
    expect(badge.classes()).toContain('storytype-document-cover__badge--revoked');
  });

  it('speaks the language of the labels', () => {
    const text = mount(DocumentCover, { props: documentCoverPtBrMock }).text();
    expect(text).toContain('DOCUMENTO REGISTRADO');
    expect(text).toContain('Chave de validação');
  });
});
