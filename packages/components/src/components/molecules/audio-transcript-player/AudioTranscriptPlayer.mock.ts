import type {
  AudioTranscriptPlayerEmits,
  AudioTranscriptPlayerModels,
  AudioTranscriptPlayerProps,
  AudioTranscriptPlayerType,
  TranscriptLine,
} from './AudioTranscriptPlayer.types';

/**
 * A silent WAV of the given length, as a `data:` address: a recording for
 * stories and tests, with no file to ship. 8 kHz, 8-bit mono.
 */
export function silentAudioUrl(seconds: number): string {
  const rate = 8000;
  const samples = Math.max(1, Math.round(seconds * rate));
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  write(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(128, 44);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/** The lines of a short sample episode about the sample agreement. */
export const TRANSCRIPT_SAMPLE_LINES: readonly TranscriptLine[] = [
  {
    id: 'l1',
    start: 0,
    speaker: 'Ana',
    text: 'Today: what a service agreement says, in plain words.',
  },
  {
    id: 'l2',
    start: 4,
    speaker: 'Bruno',
    text: 'First, the scope: what the studio will actually do.',
  },
  {
    id: 'l3',
    start: 9,
    speaker: 'Ana',
    text: 'Then the money: you pay within 30 days of approving each delivery.',
  },
  {
    id: 'l4',
    start: 14,
    speaker: 'Bruno',
    text: 'And whatever is made for the project becomes yours once it is paid.',
  },
  {
    id: 'l5',
    start: 19,
    speaker: 'Ana',
    text: 'Finally, how it ends, and what stays secret after it does.',
  },
];

export const audioTranscriptPlayerMock = (): AudioTranscriptPlayerProps => ({
  src: silentAudioUrl(24),
  lines: TRANSCRIPT_SAMPLE_LINES,
});

/** Opening at a point kept in the address. */
export const audioTranscriptPlayerFromPointMock = (): AudioTranscriptPlayerProps => ({
  ...audioTranscriptPlayerMock(),
  initialTime: 10,
});

/** In Brazilian Portuguese. */
export const audioTranscriptPlayerPortugueseMock = (): AudioTranscriptPlayerProps => ({
  src: silentAudioUrl(12),
  lines: [
    {
      id: 'p1',
      start: 0,
      speaker: 'Ana',
      text: 'Hoje: o que diz o contrato, em palavras simples.',
    },
    { id: 'p2', start: 6, speaker: 'Bruno', text: 'Primeiro, o que o estúdio vai fazer.' },
  ],
  labels: {
    player: 'Tocador',
    play: 'Tocar',
    pause: 'Pausar',
    back: s => `Voltar ${s} segundos`,
    forward: s => `Avançar ${s} segundos`,
    speed: r => `Velocidade ${r}×`,
    position: 'Posição',
    transcript: 'Transcrição',
    playFrom: t => `Ouvir a partir de ${t}`,
  },
});

export const generateMockData = (): AudioTranscriptPlayerType => {
  const props: AudioTranscriptPlayerProps = audioTranscriptPlayerMock();
  const models: AudioTranscriptPlayerModels = { current: undefined };
  const emits: AudioTranscriptPlayerEmits = (() => undefined) as AudioTranscriptPlayerEmits;

  return { props, models, emits } satisfies AudioTranscriptPlayerType as AudioTranscriptPlayerType;
};
