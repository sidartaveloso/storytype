import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { SAMPLE_CAST } from '../../../utils/use-case-view/use-case-view.mock';
import CastCard from '../../molecules/cast-card/CastCard.vue';
import { castPanelCompleteMock, castPanelMock } from './CastPanel.mock';
import CastPanel from './CastPanel.vue';

describe('CastPanel', () => {
  it('names the band and lists one card per character', () => {
    const wrapper = mount(CastPanel, { props: castPanelMock });
    expect(wrapper.find('h2').text()).toBe('Cast');
    expect(wrapper.attributes('id')).toBe('cast');
    expect(wrapper.attributes('aria-labelledby')).toBe(wrapper.find('h2').attributes('id'));
    expect(wrapper.findAllComponents(CastCard)).toHaveLength(SAMPLE_CAST.length);
  });

  it('lists the pending of the cast and of the system, with the prism and the links', () => {
    const wrapper = mount(CastPanel, { props: castPanelMock });
    const note = wrapper.find('[role="note"]');
    expect(note.find('h3').text()).toBe('What is missing');
    const items = note.findAll('li').map(item => item.text().replace(/\s+/g, ' '));
    expect(items).toEqual([
      'Characters in no test: Aristotle, Thales',
      'Stories with no character: HU-AD-10',
      'Identity under the prism of the regulars (regulars): Sounds, Rhythm of the movement',
    ]);
    expect(note.find('a').attributes('href')).toBe('#HU-AD-10');
  });

  it('says nothing is missing when there is nothing', () => {
    const wrapper = mount(CastPanel, { props: castPanelCompleteMock });
    expect(wrapper.find('[role="note"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Nothing is missing');
  });

  it('credits every portrait with an author, linked to its source', () => {
    const wrapper = mount(CastPanel, { props: castPanelMock });
    const credits = wrapper.find('.storytype-cast-panel__credits');
    expect(credits.text().replace(/\s+/g, ' ')).toMatch(
      /^Portraits: Socrates, by an unknown engraver \(Public domain\); Plato/
    );
    expect(credits.text().endsWith('.')).toBe(true);
    const first = credits.find('a');
    expect(first.attributes('target')).toBe('_blank');
    expect(first.attributes('rel')).toBe('noopener');
    expect(credits.findAll('a')).toHaveLength(5);
  });

  it('lights the chosen character and forwards the events of the cards', async () => {
    const wrapper = mount(CastPanel, { props: { ...castPanelMock, litMember: 'diogenes' } });
    const cards = wrapper.findAllComponents(CastCard);
    expect(cards[2]?.classes()).toContain('storytype-cast-card--lit');
    await cards[0]?.trigger('mouseenter');
    await cards[0]?.trigger('mouseleave');
    await cards[0]?.find('button').trigger('click');
    expect(wrapper.emitted('enter')?.[0]).toEqual([SAMPLE_CAST[0]]);
    expect(wrapper.emitted('leave')?.[0]).toEqual([SAMPLE_CAST[0]]);
    expect(wrapper.emitted('go')?.[0]).toEqual(['HU-AD-01']);
  });

  it('forwards the appearance slot and speaks the language passed', () => {
    const wrapper = mount(CastPanel, {
      props: { ...castPanelMock, labels: USE_CASE_LABELS_PT_BR },
      slots: {
        appearance:
          '<template #appearance="{ member }"><i class="look">{{ member.id }}</i></template>',
      },
    });
    expect(wrapper.findAll('.look').map(item => item.text())).toEqual(
      SAMPLE_CAST.map(member => member.id)
    );
    expect(wrapper.find('h2').text()).toBe('Elenco');
  });
});
