import type {
  ToggleSwitchEmits,
  ToggleSwitchModels,
  ToggleSwitchProps,
  ToggleSwitchType,
} from './ToggleSwitch.types';

/** Off, with its name. */
export const toggleSwitchMock: ToggleSwitchProps = { label: 'Read in plain words' };

/** On. */
export const toggleSwitchOnMock: ToggleSwitchProps = { label: 'Show the guide', modelValue: true };

/** Small, with the name hidden (only for assistive technology). */
export const toggleSwitchIconOnlyMock: ToggleSwitchProps = {
  label: 'Show the navigation',
  hideLabel: true,
  size: 'sm',
};

/** In Brazilian Portuguese. */
export const toggleSwitchPortugueseMock: ToggleSwitchProps = {
  label: 'Ler em linguagem simples',
  modelValue: true,
};

export const generateMockData = (): ToggleSwitchType => {
  const props: ToggleSwitchProps = { ...toggleSwitchMock };
  const models: ToggleSwitchModels = { modelValue: false };
  const emits: ToggleSwitchEmits = (() => undefined) as ToggleSwitchEmits;

  return { props, models, emits } satisfies ToggleSwitchType as ToggleSwitchType;
};
