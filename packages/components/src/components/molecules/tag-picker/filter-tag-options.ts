import type { TagPickerOption } from './TagPicker.types';

const plain = (text: string): string => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const rankOf = (option: TagPickerOption, term: string): number => {
  const names = [option.label, ...(option.keywords ?? [])].map(plain);
  if (names.some(name => name.startsWith(term))) return 0;
  if (names.some(name => name.split(/[\s-]+/).some(word => word.startsWith(term)))) return 1;
  return names.some(name => name.includes(term)) ? 2 : 3;
};

/**
 * The options that answer to what was typed, with no regard for accents or
 * case: the ones that start with the term come before the ones with a word
 * starting with it, and those before the ones that only contain it. Within
 * each rank the order given is kept.
 */
export function filterTagOptions(
  options: readonly TagPickerOption[],
  typed: string
): readonly TagPickerOption[] {
  const term = plain(typed.trim());
  if (term === '') return options;
  return options
    .map((option, order) => ({ option, order, rank: rankOf(option, term) }))
    .filter(candidate => candidate.rank < 3)
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .map(candidate => candidate.option);
}
