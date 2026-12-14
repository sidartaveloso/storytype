import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { lineGuideMock, lineGuideOpenModels } from './LineGuide.mock';
import LineGuide from './LineGuide.vue';

describe('LineGuide', () => {
  it('is closed by default, with the summary', () => {
    const wrapper = mount(LineGuide, { props: lineGuideMock });
    expect(wrapper.element.tagName).toBe('DETAILS');
    expect(wrapper.attributes('open')).toBeUndefined();
    expect(wrapper.find('summary').text()).toBe('What each station means and what can be trusted');
  });

  it('explains each station', () => {
    const items = mount(LineGuide, { props: lineGuideMock }).findAll(
      '.storytype-line-guide__stations li'
    );
    expect(items).toHaveLength(7);
    expect(items[0]?.text()).toBe(
      'Specified. The story is written down: who acts, what changes, what becomes impossible.'
    );
  });

  it('says where the view comes from', () => {
    const items = mount(LineGuide, { props: lineGuideMock })
      .findAll('.storytype-line-guide__provenance li')
      .map(item => item.text());
    expect(items).toEqual([
      'Made on 2026-12-08.',
      'The stations are a ladder: a story only moves on when the station before is done.',
      'The stations from the contract to the server are read from the code and the test results.',
      'Simulated outside service. The story passes with an outside service simulated, not the real one.',
      'Lunch at the counter. The first week of the diner.',
      'The pantry. A complaint from Socrates.',
      'No priority. Not in the priority order yet.',
    ]);
  });

  it('writes the glossary in one paragraph', () => {
    const glossary = mount(LineGuide, { props: lineGuideMock }).find(
      '.storytype-line-guide__glossary'
    );
    expect(glossary.text()).toBe(
      'Tab: What a customer owes, paid later. Counter: Where the lunch is ordered and served.'
    );
    expect(glossary.findAll('strong')).toHaveLength(2);
  });

  it('opens from v-model:open and reports the toggle', async () => {
    const wrapper = mount(LineGuide, { props: { ...lineGuideMock, ...lineGuideOpenModels } });
    expect(wrapper.attributes('open')).toBeDefined();
    (wrapper.element as HTMLDetailsElement).open = false;
    await wrapper.trigger('toggle');
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
  });

  it('takes the labels of another language', () => {
    const wrapper = mount(LineGuide, {
      props: { ...lineGuideMock, labels: USE_CASE_LABELS_PT_BR },
    });
    expect(wrapper.find('summary').text()).toBe('O que é cada estação e em que dá para confiar');
    expect(wrapper.find('.storytype-line-guide__provenance li').text()).toBe(
      'Gerada em 08/12/2026.'
    );
  });
});
