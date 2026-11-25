import type {
  PlaybackControlsEmits,
  PlaybackControlsModels,
  PlaybackControlsProps,
  PlaybackControlsType,
} from './PlaybackControls.types';

/** Not started yet, on the first of five slides. */
export const playbackStoppedMock: PlaybackControlsProps = { state: 'stopped', index: 0, total: 5 };

/** Playing the third slide. */
export const playbackPlayingMock: PlaybackControlsProps = { state: 'playing', index: 2, total: 5 };

/** Paused on the third slide. */
export const playbackPausedMock: PlaybackControlsProps = { state: 'paused', index: 2, total: 5 };

/** Reached the last slide. */
export const playbackFinishedMock: PlaybackControlsProps = {
  state: 'finished',
  index: 4,
  total: 5,
};

/** Nothing can be played any more. */
export const playbackClosedMock: PlaybackControlsProps = { state: 'closed', index: 2, total: 5 };

/** Every text in Brazilian Portuguese, with the position counted in slides. */
export const playbackPortugueseMock: PlaybackControlsProps = {
  ...playbackPausedMock,
  labels: {
    group: 'Reprodução',
    previous: 'Slide anterior',
    next: 'Próximo slide',
    start: 'Iniciar',
    pause: 'Pausar',
    resume: 'Retomar',
    replay: 'Repetir',
  },
  formatPosition: (current, total) => `Slide ${current} de ${total}`,
};

export const generateMockData = (): PlaybackControlsType => {
  const props: PlaybackControlsProps = { ...playbackStoppedMock };
  const models: PlaybackControlsModels = {};
  const emits: PlaybackControlsEmits = {} as PlaybackControlsEmits;

  return { props, models, emits } satisfies PlaybackControlsType as PlaybackControlsType;
};
