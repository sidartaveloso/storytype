import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { copyImageAsPng } from './copy-image';

/**
 * jsdom has no ClipboardItem and no OffscreenCanvas, and it does not load
 * images — those are browser APIs. The doubles record what the function asked.
 *
 * What these tests do NOT prove: that the browser accepts the result. That only
 * shows in a real Chromium, and it was there that a strict Content Security
 * Policy was found to refuse `fetch('blob:…')` — hence the "no fetch" test below.
 */

interface CapturedItem {
  types: string[];
  blobs: Record<string, Blob>;
}

let written: CapturedItem[];
let canvasesCreated: Array<{ width: number; height: number }>;
let draws: number;
let imagesLoaded: string[];

const original = {
  ClipboardItem: globalThis.ClipboardItem,
  OffscreenCanvas: globalThis.OffscreenCanvas,
  Image: globalThis.Image,
  fetch: globalThis.fetch,
  clipboard: navigator.clipboard,
};

function installDoubles({ width = 1920, height = 1080 } = {}) {
  written = [];
  canvasesCreated = [];
  draws = 0;
  imagesLoaded = [];

  globalThis.ClipboardItem = class {
    types: string[];
    blobs: Record<string, Blob>;
    constructor(record: Record<string, Blob>) {
      this.types = Object.keys(record);
      this.blobs = record;
    }
  } as never;

  globalThis.Image = class {
    naturalWidth = width;
    naturalHeight = height;
    crossOrigin: string | null = null;
    #src = '';
    set src(value: string) {
      this.#src = value;
      imagesLoaded.push(value);
    }
    get src() {
      return this.#src;
    }
    async decode() {}
  } as never;

  globalThis.OffscreenCanvas = class {
    constructor(
      public width: number,
      public height: number
    ) {
      canvasesCreated.push({ width, height });
    }
    getContext() {
      return {
        drawImage: () => {
          draws += 1;
        },
      };
    }
    async convertToBlob({ type }: { type: string }) {
      return new Blob(['transcoded-png'], { type });
    }
  } as never;

  globalThis.fetch = vi.fn(async () => {
    throw new Error('fetch must not be used — a strict connect-src refuses it on blob:');
  }) as never;

  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: {
      write: vi.fn(async (items: CapturedItem[]) => {
        written.push(...items);
      }),
    },
  });
}

beforeEach(() => installDoubles());

afterEach(() => {
  globalThis.ClipboardItem = original.ClipboardItem;
  globalThis.OffscreenCanvas = original.OffscreenCanvas;
  globalThis.Image = original.Image;
  globalThis.fetch = original.fetch;
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: original.clipboard,
  });
  vi.restoreAllMocks();
});

describe('copyImageAsPng', () => {
  it('writes PNG to the clipboard', async () => {
    await copyImageAsPng('blob:fake/jpeg');

    expect(written).toHaveLength(1);
    expect(written[0].types).toEqual(['image/png']);
    expect(written[0].blobs['image/png'].type).toBe('image/png');
  });

  it('loads through Image, NEVER through fetch — a strict policy refuses blob: in connect-src', async () => {
    await copyImageAsPng('blob:fake/jpeg');

    expect(imagesLoaded).toEqual(['blob:fake/jpeg']);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('uses the NATURAL size: copying delivers the whole picture, not the crop on the screen', async () => {
    await copyImageAsPng('blob:fake/jpeg');

    expect(canvasesCreated).toEqual([{ width: 1920, height: 1080 }]);
    expect(draws).toBe(1);
  });

  it('converts what is already PNG too — without fetch there are no original bytes to pass along', async () => {
    await copyImageAsPng('blob:fake/png');

    expect(written[0].types).toEqual(['image/png']);
    expect(canvasesCreated).toHaveLength(1);
  });

  it('fails with a message of its own when there is no clipboard', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });

    // The caller has to tell "the browser does not support it" from "writing
    // failed", to show the right feedback.
    await expect(copyImageAsPng('blob:fake/png')).rejects.toThrow(/clipboard unavailable/i);
  });
});
