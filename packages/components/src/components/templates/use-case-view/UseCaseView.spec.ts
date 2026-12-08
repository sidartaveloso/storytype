import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { useCaseViewPortugueseMock, useCaseViewPropsMock } from './UseCaseView.mock';
import UseCaseView from './UseCaseView.vue';

describe('UseCaseView', () => {
  it('mounts the whole view from the data', () => {
    const wrapper = mount(UseCaseView, { props: useCaseViewPropsMock, attachTo: document.body });
    expect(wrapper.find('h1').text()).toBe('Use cases of the Harbour Diner');
    expect(
      wrapper.findAll(
        'section.storytype-scenario-section, section[id="lunch"], section[id="pantry"]'
      ).length
    ).toBeGreaterThan(0);
    expect(wrapper.find('#lunch-orders').exists()).toBe(true);
    expect(wrapper.find('#HU-HD-01').exists()).toBe(true);
    expect(wrapper.text()).toContain('Priority order');
    expect(wrapper.text()).toContain('Cast');
    wrapper.unmount();
  });

  it('speaks the language of the labels', () => {
    const wrapper = mount(UseCaseView, {
      props: useCaseViewPortugueseMock,
      attachTo: document.body,
    });
    expect(wrapper.text()).toContain('Ordem de prioridade');
    expect(wrapper.text()).toContain('Elenco');
    wrapper.unmount();
  });

  it('opens the use case of a story when its chip is clicked', async () => {
    const wrapper = mount(UseCaseView, { props: useCaseViewPropsMock, attachTo: document.body });
    await wrapper.find('a[href="#HU-HD-03"]').trigger('click');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(wrapper.find('#lunch-orders details').attributes('open')).toBeDefined();
    wrapper.unmount();
  });
});
