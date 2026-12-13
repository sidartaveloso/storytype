/**
 * ToggleSwitch — an on/off switch with its name beside it (`role="switch"`):
 * a reading mode, the guide, a preference. The state is a `v-model`.
 */
export interface ToggleSwitchType {
  models: ToggleSwitchModels;
  props: ToggleSwitchProps;
  emits: ToggleSwitchEmits;
}

export interface ToggleSwitchModels {
  /** On or off. */
  modelValue: boolean;
}

export interface ToggleSwitchProps {
  /** On or off. Default off. */
  modelValue?: boolean;
  /** The name of the switch, shown beside it. */
  label: string;
  /** Hides the name and keeps it only for assistive technology. */
  hideLabel?: boolean;
  disabled?: boolean;
  /** Default `md`. */
  size?: ToggleSwitchSize;
}

export const TOGGLE_SWITCH_SIZES = ['sm', 'md'] as const;

export type ToggleSwitchSize = (typeof TOGGLE_SWITCH_SIZES)[number];

/** `update:modelValue`: the person switched it; the new state. */
export type ToggleSwitchEmits = (e: 'update:modelValue', on: boolean) => void;

export interface ToggleSwitchSlots {}
