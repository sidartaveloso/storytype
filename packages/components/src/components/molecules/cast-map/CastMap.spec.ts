import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  castMapMock,
  castMapPtBrMock,
  castMapSelectedMock,
  castMapUnknownMemberMock,
} from './CastMap.mock';
import CastMap from './CastMap.vue';

describe('CastMap', () => {
  it('draws each line in order, with the system between the characters', () => {
    const wrapper = mount(CastMap, { props: castMapMock });
    const first = wrapper.findAll('.storytype-cast-map__line')[0];
    expect(first?.findAll('[data-stop]').map(stop => stop.attributes('data-stop'))).toEqual([
      'socrates',
      'system',
      'plato',
    ]);
    expect(first?.findAll('.storytype-cast-map__verb').map(verb => verb.text())).toEqual([
      'orders the lunch',
      'sends the order to',
    ]);
    expect(first?.find('.storytype-cast-map__note').text()).toContain('On the way back');
    expect(wrapper.find('[data-stop="system"]').text()).toContain('Agora Diner');
  });

  it('shows the avatar, who the character plays and how many stories they have', () => {
    const socrates = mount(CastMap, { props: castMapMock }).find('[data-stop="socrates"]');
    expect(socrates.find('img').attributes('src')).toContain('socrates.jpg');
    expect(socrates.text()).toContain('Regular');
    expect(socrates.text()).toContain('4 stories');
  });

  it('asks for a character when picked, and marks the picked one', async () => {
    const wrapper = mount(CastMap, { props: castMapSelectedMock });
    expect(wrapper.find('[data-stop="plato"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-stop="socrates"]').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['socrates']]);
    expect(wrapper.find('[data-stop="system"]').element.tagName).toBe('DIV');
  });

  it('drops the stop of a character the cast lacks, with the link that led to it', () => {
    const wrapper = mount(CastMap, { props: castMapUnknownMemberMock });
    expect(wrapper.findAll('[data-stop]').map(stop => stop.attributes('data-stop'))).toEqual([
      'system',
      'plato',
    ]);
    expect(wrapper.findAll('.storytype-cast-map__verb').map(verb => verb.text())).toEqual([
      'tells',
    ]);
  });

  it('speaks the language of the labels', () => {
    const wrapper = mount(CastMap, { props: castMapPtBrMock });
    expect(wrapper.find('h2').text()).toBe('Mapa do elenco');
    expect(wrapper.text()).toContain('4 histórias');
  });
});
