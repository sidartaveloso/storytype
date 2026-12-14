/**
 * Attributes that keep a field out of automatic filling: the browser's and the
 * password managers', which ignore `autocomplete="off"` and open their list of
 * logins over the field. Each manager reads its own: Bitwarden
 * (`data-bwignore`), 1Password (`data-1p-ignore`), LastPass (`data-lpignore`),
 * Dashlane (`data-form-type`) and Proton Pass (`data-protonpass-ignore`). Goes
 * on the field with `v-bind`.
 */
export const NO_AUTOFILL_ATTRIBUTES = {
  autocomplete: 'off',
  'data-bwignore': 'true',
  'data-1p-ignore': 'true',
  'data-lpignore': 'true',
  'data-form-type': 'other',
  'data-protonpass-ignore': 'true',
} as const;
