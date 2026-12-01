import type {
  SoundToggleControl,
  SoundToggleEmits,
  SoundToggleModels,
  SoundToggleProps,
  SoundToggleType,
} from './SoundToggle.types';

/**
 * A stand-in sound layer, with no audio: it keeps the muted state and tells
 * its listeners. For mocks and tests; real screens pass the layer from
 * `@storytype/sounds`.
 */
export function createToggleControl(muted = false): SoundToggleControl {
  let state = { muted };
  const listeners = new Set<(preferences: { readonly muted: boolean }) => void>();
  return {
    preferences: () => ({ ...state }),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    toggleMuted() {
      state = { muted: !state.muted };
      for (const listener of listeners) listener({ ...state });
    },
  };
}

/** Sound on: the button offers to mute. */
export const soundToggleMock: SoundToggleProps = { sounds: createToggleControl() };

/** Muted: the button offers to unmute. */
export const soundToggleMutedMock: SoundToggleProps = { sounds: createToggleControl(true) };

/** With its name beside the icon, in Brazilian Portuguese. */
export const soundToggleLabelledMock: SoundToggleProps = {
  sounds: createToggleControl(),
  showLabel: true,
  variant: 'outline',
  labels: { mute: 'Silenciar sons', unmute: 'Ligar sons' },
};

export const generateMockData = (): SoundToggleType => {
  const props: SoundToggleProps = { sounds: createToggleControl() };
  const models: SoundToggleModels = {};
  const emits: SoundToggleEmits = {} as SoundToggleEmits;

  return { props, models, emits } satisfies SoundToggleType as SoundToggleType;
};
