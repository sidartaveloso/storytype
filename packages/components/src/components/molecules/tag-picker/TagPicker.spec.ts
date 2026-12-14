import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { filterTagOptions } from './filter-tag-options';
import {
  TAG_PICKER_OPTIONS_MOCK,
  tagPickerFlatMock,
  tagPickerHighlightedMock,
  tagPickerMock,
  tagPickerPortugueseMock,
  tagPickerWarningMock,
} from './TagPicker.mock';
import type { TagPickerProps } from './TagPicker.types';
import { TAG_PICKER_LABELS, TAG_PICKER_LABELS_PT_BR } from './TagPicker.types';
import TagPicker from './TagPicker.vue';

const T = TAG_PICKER_LABELS;

function mountPicker(props: TagPickerProps = tagPickerMock) {
  return mount(TagPicker, { props, attachTo: document.body });
}

type Picker = ReturnType<typeof mountPicker>;

const field = (w: Picker) => w.get('input');
const optionLabels = (w: Picker) => w.findAll('[role="option"]').map(o => o.get('span').text());
const active = (w: Picker) => w.find('[aria-selected="true"]');

describe('filterTagOptions', () => {
  const ids = (typed: string) => filterTagOptions(TAG_PICKER_OPTIONS_MOCK, typed).map(o => o.id);

  it('gives every option back when nothing was typed', () => {
    expect(filterTagOptions(TAG_PICKER_OPTIONS_MOCK, '  ')).toBe(TAG_PICKER_OPTIONS_MOCK);
  });

  it('puts what starts with the term before what only contains it', () => {
    expect(ids('de')).toEqual(['deadline', 'decision']);
    expect(ids('a')).toEqual(['decision', 'date', 'deadline', 'place']);
  });

  it('finds an option by its other names', () => {
    expect(ids('keeper')).toEqual(['person']);
    expect(ids('resol')).toEqual(['decision']);
  });

  it('has no regard for accents or case', () => {
    const options = [
      { id: 'a', label: 'Função' },
      { id: 'b', label: 'Decisão' },
    ];
    expect(filterTagOptions(options, 'FUNCAO').map(o => o.id)).toEqual(['a']);
    expect(filterTagOptions(options, 'decisao').map(o => o.id)).toEqual(['b']);
  });

  it('is empty when nothing answers', () => {
    expect(ids('zzz')).toEqual([]);
  });
});

describe('TagPicker', () => {
  it('is a combobox with a list, and takes the focus when it opens', () => {
    const w = mountPicker();
    const input = field(w);
    expect(input.attributes('role')).toBe('combobox');
    expect(input.attributes('aria-label')).toBe(T.field);
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(input.attributes('aria-controls')).toBe(w.get('[role="listbox"]').attributes('id'));
    expect(document.activeElement).toBe(input.element);
    w.unmount();
  });

  it('shows the options under the title of their group, the first one highlighted', () => {
    const w = mountPicker();
    expect(w.findAll('[role="group"]').map(g => g.attributes('aria-label'))).toEqual([
      'Who',
      'When',
      'Where',
      'What',
    ]);
    expect(optionLabels(w)).toEqual(['Person', 'Role', 'Date', 'Deadline', 'Place', 'Decision']);
    expect(active(w).text()).toContain('Person');
    expect(field(w).attributes('aria-activedescendant')).toBe(active(w).attributes('id'));
    w.unmount();
  });

  it('a flat list has no group and no title', () => {
    const w = mountPicker(tagPickerFlatMock);
    expect(w.findAll('[role="group"]')).toHaveLength(0);
    expect(w.find('.storytype-tag-picker__title').exists()).toBe(false);
    expect(optionLabels(w)).toHaveLength(6);
    w.unmount();
  });

  it('opens on the option the host points at', () => {
    const w = mountPicker(tagPickerHighlightedMock);
    expect(active(w).text()).toContain('Deadline');
    w.unmount();
  });

  it('filters as the person types and says how many are left', async () => {
    const w = mountPicker();
    await field(w).setValue('de');
    expect(optionLabels(w)).toEqual(['Deadline', 'Decision']);
    expect(active(w).text()).toContain('Deadline');
    expect(w.get('[role="status"]').text()).toBe('2 options.');
    await field(w).setValue('zzz');
    expect(w.find('[role="listbox"]').exists()).toBe(false);
    expect(w.text()).toContain(T.empty);
    expect(field(w).attributes('aria-expanded')).toBe('false');
    w.unmount();
  });

  it('the arrows walk the list and go around; Home and End jump to the ends', async () => {
    const w = mountPicker();
    await field(w).trigger('keydown', { key: 'ArrowDown' });
    expect(active(w).text()).toContain('Role');
    await field(w).trigger('keydown', { key: 'ArrowUp' });
    await field(w).trigger('keydown', { key: 'ArrowUp' });
    expect(active(w).text()).toContain('Decision');
    await field(w).trigger('keydown', { key: 'Home' });
    expect(active(w).text()).toContain('Person');
    await field(w).trigger('keydown', { key: 'End' });
    expect(active(w).text()).toContain('Decision');
    w.unmount();
  });

  it('Enter and Tab use the highlighted option', async () => {
    const w = mountPicker();
    await field(w).trigger('keydown', { key: 'ArrowDown' });
    await field(w).trigger('keydown', { key: 'Enter' });
    expect(w.emitted('choose')).toEqual([['role']]);
    const other = mountPicker();
    await field(other).trigger('keydown', { key: 'Tab' });
    expect(other.emitted('choose')).toEqual([['person']]);
    w.unmount();
    other.unmount();
  });

  it('a click uses the option without taking the focus from the field', async () => {
    const w = mountPicker();
    const place = w.findAll('[role="option"]')[4];
    await place?.trigger('mousedown');
    expect(w.emitted('choose')).toEqual([['place']]);
    expect(document.activeElement).toBe(field(w).element);
    w.unmount();
  });

  it('Esc, Shift+Tab and the focus going away close it, once', async () => {
    const w = mountPicker();
    await field(w).trigger('keydown', { key: 'Escape' });
    await w.trigger('focusout');
    expect(w.emitted('close')).toHaveLength(1);
    const other = mountPicker();
    await field(other).trigger('keydown', { key: 'Tab', shiftKey: true });
    expect(other.emitted('close')).toHaveLength(1);
    expect(other.emitted('choose')).toBeUndefined();
    const third = mountPicker();
    await third.trigger('focusout');
    expect(third.emitted('close')).toHaveLength(1);
    w.unmount();
    other.unmount();
    third.unmount();
  });

  it('with nothing to use, Enter does not choose', async () => {
    const w = mountPicker();
    await field(w).setValue('zzz');
    await field(w).trigger('keydown', { key: 'Enter' });
    expect(w.emitted('choose')).toBeUndefined();
    w.unmount();
  });

  it('says why the last choice did not hold, tied to the field', () => {
    const w = mountPicker(tagPickerWarningMock);
    const warning = w.get('.storytype-tag-picker__warning');
    expect(warning.text()).toBe('"next week" is not a date.');
    expect(field(w).attributes('aria-describedby')).toBe(warning.attributes('id'));
    w.unmount();
  });

  it('a new warning lets the box close again', async () => {
    const w = mountPicker();
    await field(w).trigger('keydown', { key: 'Enter' });
    await w.setProps({ warning: 'Not here.' });
    await field(w).trigger('keydown', { key: 'Escape' });
    expect(w.emitted('close')).toHaveLength(1);
    w.unmount();
  });

  it('does not take the focus when told not to', () => {
    const w = mountPicker({ ...tagPickerMock, autofocus: false });
    expect(document.activeElement).not.toBe(field(w).element);
    w.unmount();
  });

  it('takes every text in another language', async () => {
    const w = mountPicker(tagPickerPortugueseMock);
    expect(w.get('.storytype-tag-picker__keys').text()).toContain(TAG_PICKER_LABELS_PT_BR.use);
    expect(w.get('[role="status"]').text()).toBe('6 opções.');
    await field(w).setValue('zzz');
    expect(w.text()).toContain(TAG_PICKER_LABELS_PT_BR.empty);
    w.unmount();
  });
});
