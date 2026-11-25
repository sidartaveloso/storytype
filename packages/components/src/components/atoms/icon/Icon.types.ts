import type { Component } from 'vue';

/**
 * Icon — draws an icon component at a given size and stroke width. Without
 * `ariaLabel` the icon is decorative and hidden from assistive technology.
 */
export interface IconType {
  models: IconModels;
  props: IconProps;
  emits: IconEmits;
}

export interface IconModels {}

/**
 * An SVG icon component that takes `size` and `stroke-width`, such as the
 * icons of `@lucide/vue`.
 */
export type IconComponent = Component;

export interface IconProps {
  /** The icon to draw. */
  icon: IconComponent;
  /** Size in px. Default 18. */
  size?: number;
  /** Stroke width. Default 1.75. */
  strokeWidth?: number;
  /** What a screen reader says. Without it, the icon is decorative (`aria-hidden`). */
  ariaLabel?: string;
}

export interface IconEmits {}

export interface IconSlots {}
