import type { AudioEngine, PlayRequest } from '../sound-layer/sound-layer.types';
import type { WebAudioEngineOptions } from './web-audio-engine.types';

async function fetchFromNetwork(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.arrayBuffer();
}

/**
 * The engine that makes the sounds with the Web Audio API. A file is fetched
 * and decoded once, then played as many times as asked; a recipe is called on
 * each play, with a gain node already set to the request's loudness. Nothing
 * happens before `unlock`, which the browser only allows after a gesture.
 */
export function createWebAudioEngine(options: WebAudioEngineOptions = {}): AudioEngine {
  const createContext = options.createContext ?? (() => new AudioContext());
  const fetchBytes = options.fetch ?? fetchFromNetwork;
  const warn =
    options.warn ?? ((source, error) => console.warn('A sound did not play:', source, error));

  let context: AudioContext | null = null;
  const buffers = new Map<string, Promise<AudioBuffer>>();

  const load = (audio: AudioContext, url: string): Promise<AudioBuffer> => {
    const known = buffers.get(url);
    if (known) return known;
    const loading = fetchBytes(url).then(bytes => audio.decodeAudioData(bytes));
    // A failed load can be tried again on the next play.
    loading.catch(() => buffers.delete(url));
    buffers.set(url, loading);
    return loading;
  };

  const output = (audio: AudioContext, request: PlayRequest): GainNode => {
    const gain = audio.createGain();
    gain.gain.value = request.gain;
    gain.connect(audio.destination);
    return gain;
  };

  const playFile = (audio: AudioContext, buffer: AudioBuffer, request: PlayRequest): void => {
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = request.rate;
    source.connect(output(audio, request));
    source.start(audio.currentTime + request.delayS);
  };

  return {
    async unlock(sources) {
      context ??= createContext();
      const audio = context;
      await audio.resume();
      const files = sources.filter((s): s is string => typeof s === 'string');
      await Promise.allSettled(files.map(url => load(audio, url)));
    },

    play(request) {
      const audio = context;
      if (audio === null) return;
      // The first gesture may not have counted (a synthetic click, a tab in the
      // background): every play, inside a real gesture, tries again.
      if (audio.state === 'suspended') void audio.resume().catch(() => {});
      const { source } = request;
      if (typeof source === 'function') {
        try {
          source({
            context: audio,
            destination: output(audio, request),
            at: audio.currentTime + request.delayS,
            rate: request.rate,
          });
        } catch (error) {
          warn(source.name || 'recipe', error);
        }
        return;
      }
      load(audio, source)
        .then(buffer => playFile(audio, buffer, request))
        .catch((error: unknown) => warn(source, error));
    },
  };
}
