import type {
  SoundMapControl,
  SoundMapEmits,
  SoundMapEntry,
  SoundMapGroup,
  SoundMapModels,
  SoundMapPlayResult,
  SoundMapPreferences,
  SoundMapProps,
  SoundMapSequence,
  SoundMapSilence,
  SoundMapType,
} from './SoundMap.types';

/** A stand-in layer that also remembers what it was asked to play. */
export interface MapControlStub extends SoundMapControl {
  readonly played: readonly string[];
}

/**
 * A stand-in sound layer, with no audio: it keeps the preferences, tells its
 * listeners, and says a movement played unless the sound is muted, at volume
 * zero or the movement is not known. For mocks and tests; real screens pass
 * the layer from `@storytype/sounds`.
 */
export function createMapControl(
  movements: readonly string[],
  initial: SoundMapPreferences = { muted: false, volume: 0.6 }
): MapControlStub {
  let state = { ...initial };
  const known = new Set(movements);
  const played: string[] = [];
  const listeners = new Set<(preferences: SoundMapPreferences) => void>();
  const tell = (): void => {
    for (const listener of listeners) listener({ ...state });
  };
  return {
    played,
    play(movement): SoundMapPlayResult {
      if (!known.has(movement)) return { kind: 'silent', reason: 'unknown-movement' };
      if (state.muted) return { kind: 'silent', reason: 'muted' };
      if (state.volume === 0) return { kind: 'silent', reason: 'volume-zero' };
      played.push(movement);
      return { kind: 'played' };
    },
    preferences: () => ({ ...state }),
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    toggleMuted() {
      state = { ...state, muted: !state.muted };
      tell();
    },
    setVolume(volume) {
      state = { ...state, volume: Math.min(1, Math.max(0, volume)) };
      tell();
    },
  };
}

/** The sounds of an invented notes app: what the hand does, and what happened. */
export const soundMapEntriesMock: readonly SoundMapEntry[] = [
  {
    movement: 'open-note',
    label: 'Open a note',
    where: 'A card of the list',
    sounds: ['synth/pop'],
    intent: 'Something comes forward: light, never in the way.',
    nature: 'gesture',
    visualCue: 'The card grows into the page.',
  },
  {
    movement: 'check-item',
    label: 'Check an item',
    where: 'A checklist',
    sounds: ['synth/toggle-on'],
    intent: 'A small click of done.',
    nature: 'gesture',
    visualCue: 'The box fills and the line is struck through.',
  },
  {
    movement: 'swipe-away',
    label: 'Swipe away',
    where: 'A card of the list',
    sounds: ['synth/whoosh-turn'],
    intent: 'Air moving: the card leaves to the side.',
    nature: 'gesture',
    visualCue: 'The card slides out.',
  },
  {
    movement: 'save',
    label: 'Saved',
    where: 'The editor',
    sounds: ['synth/success'],
    intent: 'It is kept: a short, warm confirmation that stays even with reduced motion.',
    nature: 'milestone',
    visualCue: 'A check mark and "Saved".',
  },
  {
    movement: 'all-done',
    label: 'List done',
    where: 'A checklist, the last item',
    sounds: ['synth/chime'],
    intent: 'A short glow, with no score.',
    nature: 'milestone',
    visualCue: 'The list title turns green.',
  },
];

export const soundMapGroupsMock: readonly SoundMapGroup[] = [
  {
    title: 'The hand',
    description: 'Gestures: they follow the hand and go quiet with reduced motion.',
    movements: ['open-note', 'check-item', 'swipe-away'],
  },
  {
    title: 'What happened',
    description: 'Milestones: they mark something done, and stay.',
    movements: ['save', 'all-done'],
  },
];

export const soundMapSequencesMock: readonly SoundMapSequence[] = [
  {
    title: 'A checklist, from first to last',
    description: 'Three items checked, a pause, and the list done.',
    steps: [
      { caption: 'Open the checklist.', movement: 'open-note' },
      { caption: 'Check the first item.', movement: 'check-item' },
      { caption: 'Read the next one.' },
      { caption: 'Check the last item.', movement: 'all-done' },
    ],
  },
];

export const soundMapSilencesMock: readonly SoundMapSilence[] = [
  { moment: 'Typing', because: 'A sound per key would be noise.' },
  { moment: 'Errors', because: 'A failure is said on the screen, not punished with a sound.' },
];

const movementsOf = (entries: readonly SoundMapEntry[]): string[] =>
  entries.map(entry => entry.movement);

/** The rows alone, in one list. */
export const soundMapMock: SoundMapProps = {
  sounds: createMapControl(movementsOf(soundMapEntriesMock)),
  entries: soundMapEntriesMock,
};

/** Everything: groups, a sequence of steps, the silences and a credit. */
export const soundMapFullMock: SoundMapProps = {
  sounds: createMapControl(movementsOf(soundMapEntriesMock)),
  entries: soundMapEntriesMock,
  groups: soundMapGroupsMock,
  sequences: soundMapSequencesMock,
  silences: soundMapSilencesMock,
  credits: [
    {
      author: 'A. Example',
      work: 'example-sounds',
      license: 'MIT',
      url: 'https://example.com/sounds',
      site: 'https://example.com',
    },
  ],
};

/** In Brazilian Portuguese. */
export const soundMapPortugueseMock: SoundMapProps = {
  ...soundMapFullMock,
  sounds: createMapControl(movementsOf(soundMapEntriesMock)),
  labels: {
    mute: 'Silenciar sons',
    unmute: 'Ligar sons',
    playAll: 'Ouvir todos em sequência',
    stop: 'Parar a sequência',
    play: 'Ouvir',
    playGroup: 'Ouvir o grupo',
    playSteps: 'Ouvir os {count} passos',
    reducedMotion: 'Menos movimento',
    playing: 'Tocando {index} de {total}: {label}',
    idle: 'Um som a cada {seconds} segundos, de cima para baixo. O primeiro clique libera o som.',
    played: 'Tocou: {label}',
    silent: '{label} ficou em silêncio: {reason}',
    silentStep: 'Silêncio de propósito',
    gesture: 'gesto',
    milestone: 'marco',
    onScreen: 'Na tela:',
    sequences: 'Passo a passo',
    silences: 'Em silêncio, de propósito',
    credits: 'Créditos',
    soundsBy: 'Sons criados por',
    soundsIn: 'no',
    site: 'Site do {work}',
    reasons: {
      'before-first-interaction': 'nada toca antes do primeiro clique',
      muted: 'o som está silenciado',
      'volume-zero': 'o volume está no zero',
      'microphone-open': 'um microfone está ouvindo',
      'reduced-motion': 'com menos movimento, os gestos calam',
      repeated: 'acabou de tocar',
      'unknown-movement': 'não está no mapa',
    },
  },
};

export const generateMockData = (): SoundMapType => {
  const props: SoundMapProps = {
    sounds: createMapControl(movementsOf(soundMapEntriesMock)),
    entries: soundMapEntriesMock,
  };
  const models: SoundMapModels = {};
  const emits: SoundMapEmits = {} as SoundMapEmits;

  return { props, models, emits } satisfies SoundMapType as SoundMapType;
};
