import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { evidenceTrailCompactMock, evidenceTrailMock } from './EvidenceTrail.mock';
import EvidenceTrail from './EvidenceTrail.vue';

describe('EvidenceTrail', () => {
  it('shows the title and one capture per station, empty where there is none', () => {
    const wrapper = mount(EvidenceTrail, { props: evidenceTrailMock });
    expect(wrapper.find('p').text()).toBe(
      'HU-AD-04 · the evidence of each station, at the same moment: what the story guarantees, seen at each station. Click to enlarge.'
    );
    expect(wrapper.findAll('button')).toHaveLength(4);
    const empty = wrapper.findAll('.storytype-evidence-trail__empty');
    expect(empty).toHaveLength(3);
    expect(empty[0]?.text()).toBe('no evidence');
    expect(wrapper.findAll('.storytype-evidence-trail__number').map(badge => badge.text())).toEqual(
      ['1', '2', '3', '4', '5', '6', '7']
    );
    expect(wrapper.find('button').attributes('aria-label')).toBe(
      '1. Specified: Specified: what HU-AD-04 guarantees, seen from here.. Open the capture.'
    );
  });

  it('draws each capture with the focal image, cropped around what matters in it', () => {
    const wrapper = mount(EvidenceTrail, { props: evidenceTrailMock });
    const pictures = wrapper.findAllComponents({ name: 'FocalImage' });
    expect(pictures).toHaveLength(4);
    expect(pictures[0]?.props()).toMatchObject({
      image: evidenceTrailMock.evidences[0]?.src,
      fit: 'cover',
      focalPoint: { x: 0.3, y: 0.3, radius: 0.3 },
    });
    // Decorative: the button already says what the capture is.
    expect(wrapper.find('button img').attributes('alt')).toBe('');
  });

  it('aligns the captures with the station markers when there is room', () => {
    const wrapper = mount(EvidenceTrail, { props: evidenceTrailMock });
    const root = wrapper.find('.storytype-evidence-trail');
    // step 160: capture min(220, 146) = 146; left = 53 - 73 - 12 = -32.
    expect(root.classes()).not.toContain('storytype-evidence-trail--compact');
    expect(root.attributes('style')).toContain('left: -32px');
    expect(root.attributes('style')).toContain(`width: ${960 + 146 + 24}px`);
    const line = wrapper.find('.storytype-evidence-trail__line');
    expect(line.attributes('style')).toContain('--storytype-evidence-trail-width: 146px');
    expect(wrapper.findAll('.storytype-evidence-trail__capture')[1]?.attributes('style')).toBe(
      'left: 172px;'
    );
  });

  it('becomes a grid inside the card when the stations are close', () => {
    const wrapper = mount(EvidenceTrail, { props: evidenceTrailCompactMock });
    const root = wrapper.find('.storytype-evidence-trail');
    expect(root.classes()).toContain('storytype-evidence-trail--compact');
    expect(root.attributes('style')).toContain('left: 24px');
    expect(root.attributes('style')).toContain('width: 660px');
    expect(wrapper.find('.storytype-evidence-trail__line--grid').exists()).toBe(true);
    expect(wrapper.find('.storytype-evidence-trail__capture').attributes('style')).toBeUndefined();
  });

  it('takes the threshold and the widths as props', () => {
    const wrapper = mount(EvidenceTrail, {
      props: { ...evidenceTrailCompactMock, compactThreshold: 50, maxWidth: 60 },
    });
    expect(wrapper.find('.storytype-evidence-trail--compact').exists()).toBe(false);
    expect(wrapper.find('.storytype-evidence-trail__line').attributes('style')).toContain(
      '--storytype-evidence-trail-width: 60px'
    );
  });

  it('emits open with the station, and enter and leave', async () => {
    const wrapper = mount(EvidenceTrail, { props: evidenceTrailMock });
    await wrapper.findAll('button')[2]?.trigger('click');
    const root = wrapper.find('.storytype-evidence-trail');
    await root.trigger('mouseenter');
    await root.trigger('mouseleave');
    expect(wrapper.emitted('open')).toEqual([[3]]);
    expect(wrapper.emitted('enter')).toHaveLength(1);
    expect(wrapper.emitted('leave')).toHaveLength(1);
  });

  it('is hidden when not visible', () => {
    const wrapper = mount(EvidenceTrail, { props: { ...evidenceTrailMock, visible: false } });
    expect(wrapper.find('.storytype-evidence-trail').attributes('hidden')).toBeDefined();
  });
});
