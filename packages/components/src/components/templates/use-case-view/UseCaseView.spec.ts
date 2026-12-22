import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  useCaseViewBranchedPropsMock,
  useCaseViewPortugueseMock,
  useCaseViewPropsMock,
} from './UseCaseView.mock';
import UseCaseView from './UseCaseView.vue';

describe('UseCaseView', () => {
  it('mounts the whole view from the data', () => {
    const wrapper = mount(UseCaseView, { props: useCaseViewPropsMock, attachTo: document.body });
    expect(wrapper.find('h1').text()).toBe('Use cases of the Agora Diner');
    expect(
      wrapper.findAll(
        'section.storytype-scenario-section, section[id="lunch"], section[id="pantry"]'
      ).length
    ).toBeGreaterThan(0);
    expect(wrapper.find('#lunch-orders').exists()).toBe(true);
    expect(wrapper.find('#HU-AD-01').exists()).toBe(true);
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
    await wrapper.find('a[href="#HU-AD-03"]').trigger('click');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(wrapper.find('#lunch-orders details').attributes('open')).toBeDefined();
    wrapper.unmount();
  });

  it('with no branching, draws no branch and no table by surface', () => {
    const wrapper = mount(UseCaseView, { props: useCaseViewPropsMock, attachTo: document.body });
    expect(wrapper.find('.storytype-branch-map').exists()).toBe(false);
    expect(wrapper.find('.storytype-surface-table').exists()).toBe(false);
    wrapper.unmount();
  });

  it('with branching, the surface of a branch filters the use cases and the stories', async () => {
    const wrapper = mount(UseCaseView, {
      props: useCaseViewBranchedPropsMock,
      attachTo: document.body,
    });
    expect(wrapper.find('.storytype-surface-table').exists()).toBe(true);
    await wrapper.find('.storytype-branch-map [data-surface="mcp"]').trigger('click');
    expect(wrapper.find('#lunch-orders').classes()).not.toContain(
      'storytype-scenario-section__out'
    );
    expect(wrapper.find('#lunch-day').classes()).toContain('storytype-scenario-section__out');
    expect(wrapper.find('#HU-AD-01').classes()).toContain('storytype-story-row--hidden');
    expect(wrapper.find('#HU-AD-02').classes()).not.toContain('storytype-story-row--hidden');
    expect(
      wrapper.find('.storytype-surface-table [data-surface="mcp"]').attributes('aria-pressed')
    ).toBe('true');
    await wrapper.find('.storytype-surface-table thead [data-surface="mcp"]').trigger('click');
    expect(wrapper.find('#lunch-day').classes()).not.toContain('storytype-scenario-section__out');
    wrapper.unmount();
  });
});
