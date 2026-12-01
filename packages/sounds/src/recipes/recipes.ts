import type { SoundPack, SoundRecipe } from '../sound-layer/sound-layer.types';

/*
 * Sounds synthesised in code: no file to load, no third-party licence. Each
 * one is short (about a second at most), starts at `at`, scales its
 * frequencies by `rate` and plays into `destination`, which already carries
 * the loudness.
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

/*
 * Body, cloth and air: sweeps, breaths of filtered noise, thumps and slaps,
 * for movements that are physical. And small electronics: hums, sparks,
 * pings and chirps. Each envelope rises to its peak in `attack` and falls to
 * silence by the end of `duration`.
 */

interface Sweep {
  readonly from: number;
  readonly to?: number;
  readonly duration: number;
  readonly type?: OscillatorType;
  readonly peak?: number;
  readonly attack?: number;
}

interface Breath {
  readonly from: number;
  readonly to?: number;
  readonly duration: number;
  readonly filter?: BiquadFilterType;
  readonly q?: number;
  readonly peak?: number;
  readonly attack?: number;
  /** Stereo position at the start and at the end, from −1 (left) to 1 (right). */
  readonly panFrom?: number;
  readonly panTo?: number;
}

function rise(gain: AudioParam, at: number, attack: number, peak: number, duration: number): void {
  gain.setValueAtTime(SILENT, at);
  gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at + attack);
  gain.exponentialRampToValueAtTime(SILENT, at + duration);
}

/** An oscillator gliding from one frequency to another. */
function sweep(sound: Parameters<SoundRecipe>[0], offset: number, s: Sweep): void {
  const { context, destination, rate } = sound;
  const at = sound.at + offset;
  const oscillator = context.createOscillator();
  oscillator.type = s.type ?? 'sine';
  oscillator.frequency.setValueAtTime(s.from * rate, at);
  if (s.to !== undefined && s.to !== s.from) {
    oscillator.frequency.exponentialRampToValueAtTime(s.to * rate, at + s.duration);
  }
  const amp = context.createGain();
  rise(amp.gain, at, s.attack ?? 0.005, s.peak ?? 0.6, s.duration);
  oscillator.connect(amp);
  amp.connect(destination);
  oscillator.start(at);
  oscillator.stop(at + s.duration + 0.05);
}

/** Two seconds of white noise per audio context, made once. */
const noises = new WeakMap<BaseAudioContext, AudioBuffer>();
function whiteNoise(context: BaseAudioContext): AudioBuffer {
  const known = noises.get(context);
  if (known) return known;
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noises.set(context, buffer);
  return buffer;
}

/** Filtered noise: air, cloth, a swish; it can travel from one side to the other. */
function breath(sound: Parameters<SoundRecipe>[0], offset: number, b: Breath): void {
  const { context, destination, rate } = sound;
  const at = sound.at + offset;
  const noise = context.createBufferSource();
  noise.buffer = whiteNoise(context);
  const filter = context.createBiquadFilter();
  filter.type = b.filter ?? 'bandpass';
  filter.Q.value = b.q ?? 1;
  filter.frequency.setValueAtTime(b.from * rate, at);
  if (b.to !== undefined && b.to !== b.from) {
    filter.frequency.exponentialRampToValueAtTime(b.to * rate, at + b.duration);
  }
  const amp = context.createGain();
  rise(amp.gain, at, b.attack ?? 0.01, b.peak ?? 0.6, b.duration);
  noise.connect(filter);
  filter.connect(amp);
  let last: AudioNode = amp;
  if ('createStereoPanner' in context && typeof context.createStereoPanner === 'function') {
    const panner = context.createStereoPanner();
    panner.pan.setValueAtTime(b.panFrom ?? 0, at);
    panner.pan.linearRampToValueAtTime(b.panTo ?? b.panFrom ?? 0, at + b.duration);
    amp.connect(panner);
    last = panner;
  }
  last.connect(destination);
  noise.start(at, Math.random());
  noise.stop(at + b.duration + 0.05);
}

/** A body landing: a low sweep and a muffled burst. */
function thud(sound: Parameters<SoundRecipe>[0], offset: number, force = 1): void {
  sweep(sound, offset, { from: 105, to: 42, duration: 0.42, peak: 1.0 * force, attack: 0.004 });
  breath(sound, offset, {
    from: 900,
    to: 180,
    duration: 0.18,
    filter: 'lowpass',
    q: 0.7,
    peak: 0.8 * force,
    attack: 0.003,
  });
}

/** A flat hand on a mat: a short, bright burst. */
function smack(sound: Parameters<SoundRecipe>[0], offset: number, force = 1): void {
  breath(sound, offset, { from: 1900, duration: 0.06, q: 0.7, peak: 1.0 * force, attack: 0.002 });
}

/** Cloth grabbed: two short tugs. */
export const clothGrab: SoundRecipe = sound => {
  breath(sound, 0, { from: 2300, to: 1500, duration: 0.07, q: 0.8, peak: 0.8, attack: 0.004 });
  breath(sound, 0.1, { from: 2000, to: 1300, duration: 0.08, q: 0.8, peak: 0.65, attack: 0.004 });
};

/** Cloth dragged, rising. */
export const clothDrag: SoundRecipe = sound =>
  breath(sound, 0, { from: 900, to: 2600, duration: 0.24, q: 1.2, peak: 0.6, attack: 0.03 });

/** A short whoosh that travels from one side to the other. */
export const whooshTurn: SoundRecipe = sound =>
  breath(sound, 0, {
    from: 380,
    to: 1500,
    duration: 0.34,
    q: 1.6,
    peak: 0.7,
    attack: 0.12,
    panFrom: -0.6,
    panTo: 0.6,
  });

/** A low, short thump: something fits into place. */
export const thumpShort: SoundRecipe = sound => {
  sweep(sound, 0, { from: 140, to: 70, duration: 0.2, peak: 0.9, attack: 0.004 });
  breath(sound, 0, {
    from: 600,
    duration: 0.07,
    filter: 'lowpass',
    q: 0.7,
    peak: 0.4,
    attack: 0.003,
  });
};

/** A quick swish and a light tap. */
export const swishTap: SoundRecipe = sound => {
  breath(sound, 0, {
    from: 650,
    to: 3200,
    duration: 0.2,
    q: 1.4,
    peak: 0.8,
    attack: 0.05,
    panFrom: 0.5,
    panTo: -0.5,
  });
  sweep(sound, 0.2, { from: 330, to: 180, duration: 0.06, type: 'triangle', peak: 0.5 });
  breath(sound, 0.2, {
    from: 2200,
    duration: 0.025,
    filter: 'highpass',
    q: 0.7,
    peak: 0.35,
    attack: 0.002,
  });
};

/** A fall: a slap and a body landing. */
export const fallSlap: SoundRecipe = sound => {
  smack(sound, 0, 1);
  thud(sound, 0.025, 1);
};

/** A long whoosh, then a slap and a body landing. */
export const whooshFall: SoundRecipe = sound => {
  breath(sound, 0, {
    from: 260,
    to: 2300,
    duration: 0.55,
    q: 1.3,
    peak: 0.75,
    attack: 0.25,
    panFrom: -0.7,
    panTo: 0.7,
  });
  smack(sound, 0.52, 1);
  thud(sound, 0.545, 1.05);
};

/** The same fall, lighter. */
export const fallSide: SoundRecipe = sound => {
  smack(sound, 0, 0.9);
  thud(sound, 0.02, 0.75);
};

/** A strong slap and a soft landing. */
export const slap: SoundRecipe = sound => {
  smack(sound, 0, 1.2);
  thud(sound, 0.015, 0.55);
};

/** Air going down, softly. */
export const slideDown: SoundRecipe = sound =>
  breath(sound, 0, { from: 320, to: 140, duration: 0.42, q: 1.2, peak: 0.45, attack: 0.15 });

/** Settling down, soft and low. */
export const settleSoft: SoundRecipe = sound => {
  sweep(sound, 0, { from: 150, to: 80, duration: 0.22, peak: 0.55, attack: 0.01 });
  breath(sound, 0, {
    from: 420,
    duration: 0.12,
    filter: 'lowpass',
    q: 0.7,
    peak: 0.3,
    attack: 0.01,
  });
};

/** Two firm knocks. */
export const doubleKnock: SoundRecipe = sound => {
  for (const offset of [0, 0.3]) {
    sweep(sound, offset, {
      from: 520,
      to: 470,
      duration: 0.09,
      type: 'triangle',
      peak: 0.7,
      attack: 0.002,
    });
    sweep(sound, offset, { from: 260, to: 240, duration: 0.12, peak: 0.5, attack: 0.002 });
  }
};

/** A hum whose filter closes: something slowing down, holding back. */
export const humFalling: SoundRecipe = ({ context, destination, at, rate }) => {
  const oscillator = context.createOscillator();
  oscillator.type = 'sawtooth';
  oscillator.frequency.setValueAtTime(110 * rate, at);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1400 * rate, at);
  filter.frequency.exponentialRampToValueAtTime(260 * rate, at + 0.9);
  const amp = context.createGain();
  amp.gain.setValueAtTime(SILENT, at);
  amp.gain.exponentialRampToValueAtTime(0.45, at + 0.03);
  amp.gain.exponentialRampToValueAtTime(SILENT, at + 0.95);
  oscillator.connect(filter);
  filter.connect(amp);
  amp.connect(destination);
  oscillator.start(at);
  oscillator.stop(at + 1);
};

/** A tone charging up, then a spark. */
export const chargeSpark: SoundRecipe = sound => {
  sweep(sound, 0, { from: 180, to: 1500, duration: 0.75, peak: 0.35, attack: 0.6 });
  breath(sound, 0.76, {
    from: 1600,
    duration: 0.09,
    filter: 'highpass',
    q: 0.7,
    peak: 0.9,
    attack: 0.002,
  });
  sweep(sound, 0.76, {
    from: 90,
    to: 60,
    duration: 0.14,
    type: 'sawtooth',
    peak: 0.35,
    attack: 0.002,
  });
};

/** A bright ping. */
export const pingBright: SoundRecipe = sound => {
  sweep(sound, 0, { from: 1568, duration: 0.18, peak: 0.55, attack: 0.004 });
  sweep(sound, 0.005, { from: 2349, duration: 0.12, peak: 0.22, attack: 0.004 });
};

/** A switch clicks, and a small tone grows. */
export const switchAmplify: SoundRecipe = sound => {
  breath(sound, 0, {
    from: 2600,
    duration: 0.02,
    filter: 'highpass',
    q: 0.7,
    peak: 0.9,
    attack: 0.001,
  });
  sweep(sound, 0, { from: 2200, duration: 0.012, type: 'square', peak: 0.25, attack: 0.001 });
  sweep(sound, 0.14, { from: 330, duration: 0.12, type: 'square', peak: 0.08 });
  sweep(sound, 0.3, { from: 660, duration: 0.3, type: 'square', peak: 0.22 });
};

/** Quick digital chirps: data on the move. */
export const dataChirps: SoundRecipe = sound => {
  sweep(sound, 0, { from: 900, to: 2400, duration: 0.1, peak: 0.2 });
  const notes = [1320, 1760, 1980, 2349, 2637, 1760, 2349];
  for (const [i, frequency] of notes.entries()) {
    sweep(sound, 0.14 + i * 0.055, {
      from: frequency,
      duration: 0.03,
      type: 'square',
      peak: 0.12,
      attack: 0.002,
    });
  }
};

/** A low hum, then a start-up arpeggio. */
export const bootArpeggio: SoundRecipe = sound => {
  sweep(sound, 0, { from: 60, duration: 0.45, peak: 0.3, attack: 0.25 });
  sweep(sound, 0, { from: 120, duration: 0.45, peak: 0.12, attack: 0.25 });
  for (const [i, frequency] of [523.25, 659.25, 783.99, 1046.5].entries()) {
    sweep(sound, 0.4 + i * 0.11, { from: frequency, duration: 0.22, type: 'triangle', peak: 0.35 });
  }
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
  'synth/cloth-grab': clothGrab,
  'synth/cloth-drag': clothDrag,
  'synth/whoosh-turn': whooshTurn,
  'synth/thump-short': thumpShort,
  'synth/swish-tap': swishTap,
  'synth/fall-slap': fallSlap,
  'synth/whoosh-fall': whooshFall,
  'synth/fall-side': fallSide,
  'synth/slap': slap,
  'synth/slide-down': slideDown,
  'synth/settle-soft': settleSoft,
  'synth/double-knock': doubleKnock,
  'synth/hum-falling': humFalling,
  'synth/charge-spark': chargeSpark,
  'synth/ping-bright': pingBright,
  'synth/switch-amplify': switchAmplify,
  'synth/data-chirps': dataChirps,
  'synth/boot-arpeggio': bootArpeggio,
};
