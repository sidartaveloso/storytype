import type { ButtonSize, ButtonVariant } from '../button/Button.types';

/**
 * SoundToggle — the button that mutes and unmutes an interface's sounds. It
 * follows the sound layer it is given, so every toggle on the screen agrees,
 * and the layer remembers the choice.
 */
export interface SoundToggleType {
  models: SoundToggleModels;
  props: SoundToggleProps;
  emits: SoundToggleEmits;
}

export interface SoundToggleModels {}

/**
 * What the toggle needs from a sound layer. The one from `@storytype/sounds`
 * has it; so can any object with these three methods.
 */
export interface SoundToggleControl {
  preferences(): { readonly muted: boolean };
  subscribe(listener: (preferences: { readonly muted: boolean }) => void): () => void;
  toggleMuted(): void;
}

/** The texts of the toggle. Both default to English. */
export interface SoundToggleLabels {
  /** The name while the sound is on: what pressing does. Default `Mute sounds`. */
  mute: string;
  /** The name while muted. Default `Unmute sounds`. */
  unmute: string;
}

export interface SoundToggleProps {
  sounds: SoundToggleControl;
  /** Default `md`. */
  size?: ButtonSize;
  /** Default `ghost`. */
  variant?: ButtonVariant;
  /** Shows the name next to the icon. Default: icon only. */
  showLabel?: boolean;
  labels?: Partial<SoundToggleLabels>;
}

/** `change`: the person toggled; the new muted state. */
export type SoundToggleEmits = (e: 'change', muted: boolean) => void;

export interface SoundToggleSlots {}
