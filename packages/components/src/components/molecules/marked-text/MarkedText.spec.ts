import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { markedTextMock, markedTextPlainMock, markedTextPtBrMock } from './MarkedText.mock';
import MarkedText from './MarkedText.vue';

const SENTENCE =
  'As a regular, I order the lunch through the CLI or the MCP, and the Agora Diner sends it to the kitchen.';

describe('MarkedText', () => {
  it('keeps the sentence whole and marks what each stretch names', () => {
    const wrapper = mount(MarkedText, { props: markedTextMock });
    expect(wrapper.text()).toBe(SENTENCE);
    const marks = wrapper.findAll('.storytype-marked-text__mark');
    expect(marks.map(mark => mark.attributes('data-mark'))).toEqual([
      'actor',
      'surface',
      'technology',
      'system',
    ]);
    expect(marks[0]?.attributes('title')).toBe('actor');
    expect(marks[0]?.attributes('data-ref')).toBe('Regular');
  });

  it('shows no mark when plain', () => {
    const wrapper = mount(MarkedText, { props: markedTextPlainMock });
    expect(wrapper.text()).toBe(SENTENCE);
    expect(wrapper.find('.storytype-marked-text__mark').exists()).toBe(false);
  });

  it('names the kinds in the language of the labels', () => {
    const wrapper = mount(MarkedText, { props: markedTextPtBrMock });
    expect(wrapper.find('[data-mark="surface"]').attributes('title')).toBe('superfície');
  });
});
