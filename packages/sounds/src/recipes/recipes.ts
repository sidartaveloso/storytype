import type { SoundPack, SoundRecipe } from '../sound-layer/sound-layer.types';

/*
 * Sounds synthesised in code: no file to load, no third-party licence. Each
 * one is short (under a second), starts at `at`, scales its frequencies by
 * `rate` and plays into `destination`, which already carries the loudness.
 */

const SILENT = 0.0001;

/** A percussive envelope: up to `peak` in `attack` seconds, down to silence in `decay`. */
function envelope(gain: AudioParam, at: number, peak: number, attack: number, decay: number): void {
  gain.setValueAtTime(SILENT, at);
  gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.exponentialRampToValueAtTime(SILENT, at + attack + decay);
}

/** One oscillator note through its own envelope. */
function tone(
  { context, destination, at, rate }: Parameters<SoundRecipe>[0],
  note: {
    readonly type: OscillatorType;
    readonly frequency: number;
    readonly to?: number;
    readonly peak: number;
    readonly attack: number;
    readonly decay: number;
    readonly offset?: number;
  }
): void {
  const start = at + (note.offset ?? 0);
  const oscillator = context.createOscillator();
  oscillator.type = note.type;
  oscillator.frequency.setValueAtTime(note.frequency * rate, start);
  if (note.to !== undefined) {
    oscillator.frequency.exponentialRampToValueAtTime(
      note.to * rate,
      start + note.attack + note.decay
    );
  }
  const amp = context.createGain();
  envelope(amp.gain, start, note.peak, note.attack, note.decay);
  oscillator.connect(amp);
  amp.connect(destination);
  oscillator.start(start);
  oscillator.stop(start + note.attack + note.decay + 0.02);
}

/** A tick: a short, bright click, for small steps and hovers. */
export const tick: SoundRecipe = sound =>
  tone(sound, { type: 'square', frequency: 1800, peak: 0.18, attack: 0.002, decay: 0.03 });

/** A pop: a round bubble that drops in pitch, for things that appear. */
export const pop: SoundRecipe = sound =>
  tone(sound, { type: 'sine', frequency: 620, to: 220, peak: 0.5, attack: 0.005, decay: 0.09 });

/** A chime: two bell-like partials, for a milestone. */
export const chime: SoundRecipe = sound => {
  tone(sound, { type: 'sine', frequency: 880, peak: 0.35, attack: 0.004, decay: 0.6 });
  tone(sound, { type: 'sine', frequency: 1320, peak: 0.15, attack: 0.004, decay: 0.45 });
};

/** A success: three notes going up (a major arpeggio), for something finished. */
export const success: SoundRecipe = sound => {
  const notes = [523.25, 659.25, 783.99];
  for (const [i, frequency] of notes.entries()) {
    tone(sound, {
      type: 'triangle',
      frequency,
      peak: 0.3,
      attack: 0.006,
      decay: 0.22,
      offset: i * 0.075,
    });
  }
};

/** A switch turning on: two clicks going up. */
export const toggleOn: SoundRecipe = sound => {
  tone(sound, { type: 'square', frequency: 900, peak: 0.12, attack: 0.002, decay: 0.025 });
  tone(sound, {
    type: 'square',
    frequency: 1350,
    peak: 0.12,
    attack: 0.002,
    decay: 0.03,
    offset: 0.045,
  });
};

/** A switch turning off: two clicks going down. */
export const toggleOff: SoundRecipe = sound => {
  tone(sound, { type: 'square', frequency: 1350, peak: 0.12, attack: 0.002, decay: 0.025 });
  tone(sound, {
    type: 'square',
    frequency: 900,
    peak: 0.12,
    attack: 0.002,
    decay: 0.03,
    offset: 0.045,
  });
};

/** A page turning: a breath of paper, filtered noise that sweeps up and fades. */
export const pageTurn: SoundRecipe = ({ context, destination, at, rate }) => {
  const seconds = 0.32;
  const length = Math.max(1, Math.floor(context.sampleRate * seconds));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  // A fixed seed: every page sounds like paper, and the tests stay stable.
  let seed = 0x2f6b;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(900 * rate, at);
  filter.frequency.exponentialRampToValueAtTime(2800 * rate, at + seconds * 0.7);
  const amp = context.createGain();
  amp.gain.setValueAtTime(SILENT, at);
  amp.gain.exponentialRampToValueAtTime(0.5, at + 0.06);
  amp.gain.exponentialRampToValueAtTime(SILENT, at + seconds);
  noise.connect(filter);
  filter.connect(amp);
  amp.connect(destination);
  noise.start(at);
  noise.stop(at + seconds);
};

/** The synthesised sounds as a pack, ready to register: `synth/tick`, `synth/page-turn`… */
export const SYNTHESIZED_SOUNDS: SoundPack = {
  'synth/tick': tick,
  'synth/pop': pop,
  'synth/chime': chime,
  'synth/success': success,
  'synth/toggle-on': toggleOn,
  'synth/toggle-off': toggleOff,
  'synth/page-turn': pageTurn,
};
