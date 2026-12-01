import { describe, expect, it, vi } from 'vitest';
import type { PlayRequest, RecipeContext } from '../sound-layer/sound-layer.types';
import { createWebAudioEngine } from './web-audio-engine';

/** A small stand-in for the browser's AudioContext: it records what was built and started. */
function fakeContext() {
  const started: { buffer: unknown; rate: number; at: number; gain: number }[] = [];
  const gains: { value: number; connected: unknown[] }[] = [];
  const destination = { kind: 'destination' };
  const context = {
    currentTime: 10,
    state: 'running' as AudioContextState,
    destination,
    resume: vi.fn(async () => {}),
    decodeAudioData: vi.fn(async (bytes: ArrayBuffer) => ({ decoded: bytes.byteLength })),
    createGain() {
      const node = {
        gain: { value: 1 },
        connected: [] as unknown[],
        connect(to: unknown) {
          node.connected.push(to);
          return to;
        },
      };
      gains.push({ value: 0, connected: node.connected });
      return node;
    },
    createBufferSource() {
      const node = {
        buffer: null as unknown,
        playbackRate: { value: 1 },
        target: null as { gain: { value: number } } | null,
        connect(to: { gain: { value: number } }) {
          node.target = to;
          return to;
        },
        start(at: number) {
          started.push({
            buffer: node.buffer,
            rate: node.playbackRate.value,
            at,
            gain: node.target?.gain.value ?? Number.NaN,
          });
        },
      };
      return node;
    },
  };
  return { context: context as unknown as AudioContext, started, destination };
}

const request = (extra: Partial<PlayRequest>): PlayRequest => ({
  source: '/a.mp3',
  gain: 0.5,
  rate: 1.5,
  delayS: 0.2,
  ...extra,
});

const settle = () => new Promise(resolve => setTimeout(resolve, 0));

describe('createWebAudioEngine', () => {
  it('nothing plays before unlock', async () => {
    const fake = fakeContext();
    const engine = createWebAudioEngine({
      createContext: () => fake.context,
      fetch: async () => new ArrayBuffer(4),
    });
    engine.play(request({}));
    await settle();
    expect(fake.started).toHaveLength(0);
  });

  it('unlock resumes the audio and loads each file once, leaving recipes for later', async () => {
    const fake = fakeContext();
    const fetch = vi.fn(async (_url: string) => new ArrayBuffer(4));
    const engine = createWebAudioEngine({ createContext: () => fake.context, fetch });
    await engine.unlock(['/a.mp3', () => {}, '/b.mp3']);
    engine.play(request({ source: '/a.mp3' }));
    await settle();
    expect(fake.context.resume).toHaveBeenCalled();
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/a.mp3', '/b.mp3']);
  });

  it('plays a file with the request’s gain, rate and delay', async () => {
    const fake = fakeContext();
    const engine = createWebAudioEngine({
      createContext: () => fake.context,
      fetch: async () => new ArrayBuffer(8),
    });
    await engine.unlock([]);
    engine.play(request({}));
    await settle();
    expect(fake.started).toEqual([{ buffer: { decoded: 8 }, rate: 1.5, at: 10.2, gain: 0.5 }]);
  });

  it('calls a recipe with the context, a gain node set to the loudness, the time and the rate', async () => {
    const fake = fakeContext();
    const engine = createWebAudioEngine({ createContext: () => fake.context });
    await engine.unlock([]);
    let received: RecipeContext | undefined;
    engine.play(
      request({
        source: sound => {
          received = sound;
        },
      })
    );
    expect(received?.context).toBe(fake.context);
    expect(received?.at).toBeCloseTo(10.2);
    expect(received?.rate).toBe(1.5);
    expect((received?.destination as unknown as { gain: { value: number } }).gain.value).toBe(0.5);
  });

  it('a play resumes a context the browser left suspended', async () => {
    const fake = fakeContext();
    const engine = createWebAudioEngine({ createContext: () => fake.context });
    await engine.unlock([]);
    (fake.context as unknown as { state: AudioContextState }).state = 'suspended';
    fake.context.resume = vi.fn(async () => {});
    engine.play(request({ source: () => {} }));
    expect(fake.context.resume).toHaveBeenCalledTimes(1);
  });

  it('a missing file or a broken recipe is reported, not thrown', async () => {
    const fake = fakeContext();
    const warn = vi.fn();
    const engine = createWebAudioEngine({
      createContext: () => fake.context,
      fetch: async () => {
        throw new Error('404');
      },
      warn,
    });
    await engine.unlock([]);
    engine.play(request({}));
    engine.play(
      request({
        source: function brokenChime() {
          throw new Error('boom');
        },
      })
    );
    await settle();
    expect(warn.mock.calls.map(([source]) => source)).toEqual(['brokenChime', '/a.mp3']);
  });
});
