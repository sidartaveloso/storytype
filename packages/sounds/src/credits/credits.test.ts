import { describe, expect, it } from 'vitest';
import type { SoundCredit } from '../sound-layer/sound-layer.types';
import { creditsFor } from './credits';

const AUTHOR: SoundCredit = {
  author: 'A. Maker',
  work: 'a sound library',
  license: 'MIT',
  url: 'https://example.com/library',
  text: 'Sounds by A. Maker (MIT)',
};
const RECORDING: SoundCredit = {
  author: 'A. Recordist',
  work: 'Rain on a roof',
  license: 'CC0 1.0',
  url: 'https://example.com/rain',
  text: '"Rain on a roof" by A. Recordist (CC0 1.0)',
};
const CATALOGUE = [
  { id: 'tap/soft', credits: [AUTHOR] },
  { id: 'rain/roof', credits: [AUTHOR, RECORDING] },
  { id: 'rain/tin', credits: [{ ...AUTHOR }, RECORDING] },
];

describe('creditsFor', () => {
  it('credits only the sounds the app uses, one credit per work, in order', () => {
    expect(creditsFor(['rain/roof', 'rain/tin', 'tap/soft'], CATALOGUE)).toEqual([
      AUTHOR,
      RECORDING,
    ]);
    expect(creditsFor(['tap/soft'], CATALOGUE)).toEqual([AUTHOR]);
  });

  it('sounds no catalogue credits add nothing', () => {
    expect(creditsFor(['synth/tick', 'my-app/brand'], CATALOGUE)).toEqual([]);
    expect(creditsFor(['tap/soft'])).toEqual([]);
  });

  it('joins several catalogues', () => {
    const other = [{ id: 'bell/one', credits: [RECORDING] }];
    expect(creditsFor(['bell/one', 'tap/soft'], CATALOGUE, other)).toEqual([RECORDING, AUTHOR]);
  });
});
