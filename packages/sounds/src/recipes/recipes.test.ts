import { describe, expect, it } from 'vitest';
import type { RecipeContext, SoundRecipe } from '../sound-layer/sound-layer.types';
import { SYNTHESIZED_SOUNDS } from './recipes';

/** A stand-in AudioContext that records the nodes, when they start and stop, and the frequencies. */
function recorder() {
  const starts: number[] = [];
  const stops: number[] = [];
  const frequencies: number[] = [];
  let toDestination = 0;
  const param = () => ({
    value: 0,
    setValueAtTime(value: number) {
      frequencies.push(value);
    },
    exponentialRampToValueAtTime() {},
  });
  const node = <T extends object>(extra: T) => ({
    connect(target: unknown) {
      if (target === destination) toDestination++;
      return target;
    },
    start(at: number) {
      starts.push(at);
    },
    stop(at: number) {
      stops.push(at);
    },
    ...extra,
  });
  const destination = { kind: 'destination' };
  const context = {
    sampleRate: 8_000,
    createOscillator: () => node({ type: 'sine', frequency: param() }),
    createGain: () => node({ gain: { ...param(), setValueAtTime() {} } }),
    createBiquadFilter: () => node({ type: 'lowpass', Q: { value: 1 }, frequency: param() }),
    createBufferSource: () => node({ buffer: null }),
    createBuffer: (_channels: number, length: number) => {
      const data = new Float32Array(length);
      return { getChannelData: () => data, data };
    },
  };
  const play = (recipe: SoundRecipe, rate = 1) => {
    recipe({
      context: context as unknown as BaseAudioContext,
      destination: destination as unknown as AudioNode,
      at: 5,
      rate,
    } satisfies RecipeContext);
  };
  return { play, starts, stops, frequencies, routed: () => toDestination };
}

describe('synthesised sounds', () => {
  it('the catalogue has 25 sounds, all under synth/', () => {
    expect(Object.keys(SYNTHESIZED_SOUNDS)).toHaveLength(25);
    expect(Object.keys(SYNTHESIZED_SOUNDS).every(id => id.startsWith('synth/'))).toBe(true);
  });

  it.each(
    Object.entries(SYNTHESIZED_SOUNDS)
  )('%s starts at the given time, ends within 1.1 s and reaches the output', (_, recipe) => {
    const sound = recorder();
    sound.play(recipe as SoundRecipe);
    expect(sound.starts.length).toBeGreaterThan(0);
    expect(Math.min(...sound.starts)).toBe(5);
    expect(Math.max(...sound.stops)).toBeLessThanOrEqual(6.1);
    expect(sound.routed()).toBeGreaterThan(0);
  });

  it('the rate raises the pitch: an octave up doubles every frequency', () => {
    const normal = recorder();
    normal.play(SYNTHESIZED_SOUNDS['synth/chime'] as SoundRecipe, 1);
    const octave = recorder();
    octave.play(SYNTHESIZED_SOUNDS['synth/chime'] as SoundRecipe, 2);
    const audible = (list: number[]) => list.filter(f => f > 1);
    expect(audible(octave.frequencies)).toEqual(audible(normal.frequencies).map(f => f * 2));
  });
});
