import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { branchMapMock, branchMapPtBrMock, branchMapSelectedMock } from './BranchMap.mock';
import BranchMap from './BranchMap.vue';

describe('BranchMap', () => {
  it('draws one lane per surface, with the count at each stage', () => {
    const wrapper = mount(BranchMap, { props: branchMapMock });
    const lanes = wrapper.findAll('.storytype-branch-map__lane');
    expect(lanes.map(lane => lane.find('button').text())).toEqual([
      'CLI',
      'MCP',
      'Panel',
      'E-mail',
    ]);
    const email = lanes[3]?.findAll('.storytype-branch-map__stage').map(stage => stage.text());
    expect(email).toEqual([
      'not started: 1',
      'Exists: 1',
      'Proven on the surface: 0',
      'End to end: 0',
    ]);
  });

  it('says on each lane how many stories are at the end of the branch', () => {
    const cli = mount(BranchMap, { props: branchMapMock }).find('[data-surface="cli"]');
    expect(cli.attributes('aria-label')).toBe('CLI: 5 of 7 at the end of the branch.');
  });

  it('asks to filter by the surface of the lane, and shows the chosen one pressed', async () => {
    const wrapper = mount(BranchMap, { props: branchMapSelectedMock });
    expect(wrapper.find('[data-surface="e-mail"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('[data-surface="mcp"]').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['mcp']]);
  });

  it('takes the labels of another language', () => {
    expect(mount(BranchMap, { props: branchMapPtBrMock }).text()).toContain(
      'Na mão de quem usa: um ramo por superfície'
    );
  });
});
