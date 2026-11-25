import type { SoundLayerOptions } from '../sound-layer/sound-layer.types';

/** What the browser layer needs: the pack and the map; the rest has browser defaults. */
export type BrowserSoundsOptions<Movement extends string = string> = Omit<
  SoundLayerOptions<Movement>,
  'engine' | 'storage' | 'prefersReducedMotion'
> &
  Partial<Pick<SoundLayerOptions<Movement>, 'engine' | 'storage' | 'prefersReducedMotion'>> & {
    /** The window to listen to and to store in. Default the global `window`. */
    readonly window?: Window;
  };
