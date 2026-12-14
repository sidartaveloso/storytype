import { describe, expect, it } from 'vitest';
import { NO_AUTOFILL_ATTRIBUTES } from './autofill';

describe('NO_AUTOFILL_ATTRIBUTES', () => {
  it('turns the browser filling off and names each password manager', () => {
    expect(NO_AUTOFILL_ATTRIBUTES.autocomplete).toBe('off');
    expect(Object.keys(NO_AUTOFILL_ATTRIBUTES)).toEqual([
      'autocomplete',
      'data-bwignore',
      'data-1p-ignore',
      'data-lpignore',
      'data-form-type',
      'data-protonpass-ignore',
    ]);
  });
});
