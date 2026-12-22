import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import {
  surfaceTableMock,
  surfaceTablePtBrMock,
  surfaceTableSelectedMock,
} from './SurfaceTable.mock';
import SurfaceTable from './SurfaceTable.vue';

describe('SurfaceTable', () => {
  it('has one row per story of the line that requires a surface, and one column per surface', () => {
    const wrapper = mount(SurfaceTable, { props: surfaceTableMock });
    expect(wrapper.findAll('thead button').map(button => button.text())).toEqual([
      'CLI',
      'MCP',
      'Panel',
      'E-mail',
    ]);
    expect(wrapper.findAll('tbody tr')).toHaveLength(7);
  });

  it('writes the stage in each cell, with why on hover, and a dash where the surface is not required', () => {
    const wrapper = mount(SurfaceTable, { props: surfaceTableMock });
    const row = wrapper.findAll('tbody tr').find(item => item.text().includes('AD-04'));
    const cells = row?.findAll('td') ?? [];
    expect(cells.map(cell => cell.text())).toEqual([
      'End to end',
      '—',
      'Proven on the surface',
      'not started',
    ]);
    expect(cells[3]?.attributes('title')).toBe('No e-mail cites the story yet.');
    expect(cells[0]?.classes()).toContain('storytype-surface-table__cell--end');
  });

  it('filters by the surface of a column, and goes to a story', async () => {
    const wrapper = mount(SurfaceTable, { props: surfaceTableSelectedMock });
    expect(wrapper.find('thead [data-surface="mcp"]').attributes('aria-pressed')).toBe('true');
    await wrapper.find('thead [data-surface="panel"]').trigger('click');
    await wrapper.find('tbody a').trigger('click');
    expect(wrapper.emitted('select')).toEqual([['panel']]);
    expect(wrapper.emitted('go')).toEqual([['HU-AD-01']]);
  });

  it('takes the labels of another language', () => {
    expect(mount(SurfaceTable, { props: surfaceTablePtBrMock }).text()).toContain(
      'Histórias por superfície'
    );
  });
});
