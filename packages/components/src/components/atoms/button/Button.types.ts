import type { IconComponent } from '../icon/Icon.types';

/**
 * Button — outline (default), primary or ghost, with an optional icon on the
 * left. `pressed` marks the current choice of a group. Without text in the
 * default slot it becomes an icon-only button, named by `ariaLabel`.
 */
export interface ButtonType {
  models: ButtonModels;
  props: ButtonProps;
  emits: ButtonEmits;
}

export interface ButtonModels {}

export const BUTTON_VARIANTS = ['outline', 'primary', 'ghost'] as const;

/** `outline`: bordered, on the surface. `primary`: filled. `ghost`: no border, no background. */
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const BUTTON_SIZES = ['md', 'sm'] as const;

/** `md`: 40px high. `sm`: 32px high, with a smaller icon. */
export type ButtonSize = (typeof BUTTON_SIZES)[number];

export interface ButtonProps {
  /** Default `outline`. */
  variant?: ButtonVariant;
  /** Default `md`. */
  size?: ButtonSize;
  /** Icon drawn on the left by `Icon`: 18px, or 16px when `sm`. */
  icon?: IconComponent;
  /**
   * Marks the current choice of a group (`aria-pressed`). Left out, the button
   * is not a toggle and has no `aria-pressed`.
   */
  pressed?: boolean;
  disabled?: boolean;
  /** Accessible name. Required when the button has only an icon. */
  ariaLabel?: string;
}

/** `click`: the button was clicked. Never emitted while disabled. */
export type ButtonEmits = (e: 'click', event: MouseEvent) => void;

export interface ButtonSlots {
  /** The text. Without it, the button is icon-only. */
  default?: () => unknown;
}
