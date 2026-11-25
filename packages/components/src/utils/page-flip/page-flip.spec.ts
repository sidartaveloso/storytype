import { describe, expect, it } from 'vitest';
import {
  backgroundImageOf,
  composeMatrices,
  dragInFlipSpace,
  ease,
  faceStrips,
  flipStrips,
  horizontalExtent,
  identityMatrix,
  multiplyMatrices,
  perspectiveMatrix,
  projectX,
  rotateYMatrix,
  sizeInFlipSpace,
  stripLighting,
  stripWidth,
  TRANSPOSE,
  toMatrix3d,
  translateMatrix,
  transposedPosition,
  turnOpacity,
  visiblePages,
} from './page-flip';
import type { FlipParameters, Matrix4x4 } from './page-flip.types';

const TWO_WITH_COVER = { open: 2, cover: true } as const;
const TWO_WITHOUT_COVER = { open: 2, cover: false } as const;

describe('visiblePages', () => {
  it('with a cover, in two, the first stands alone and the others go in pairs', () => {
    expect(visiblePages(0, 3, TWO_WITH_COVER)).toEqual([0]);
    expect(visiblePages(1, 3, TWO_WITH_COVER)).toEqual([1, 2]);
    expect(visiblePages(2, 3, TWO_WITH_COVER)).toEqual([1, 2]);
  });

  it('without a cover, in two, the pairs start at the first', () => {
    expect(visiblePages(0, 3, TWO_WITHOUT_COVER)).toEqual([0, 1]);
    expect(visiblePages(1, 3, TWO_WITHOUT_COVER)).toEqual([0, 1]);
    expect(visiblePages(2, 3, TWO_WITHOUT_COVER)).toEqual([2]);
  });

  it('the last stands alone on the left when it is left over from the pair', () => {
    expect(visiblePages(3, 4, TWO_WITH_COVER)).toEqual([3]);
    expect(visiblePages(4, 6, TWO_WITH_COVER)).toEqual([3, 4]);
    expect(visiblePages(5, 6, TWO_WITH_COVER)).toEqual([5]);
    expect(visiblePages(5, 6, TWO_WITHOUT_COVER)).toEqual([4, 5]);
  });

  it('in one, each page is itself, with a cover or without', () => {
    for (const cover of [true, false]) {
      expect(visiblePages(0, 3, { open: 1, cover })).toEqual([0]);
      expect(visiblePages(2, 3, { open: 1, cover })).toEqual([2]);
    }
  });

  it('outside the book no page is visible', () => {
    expect(visiblePages(-1, 3, TWO_WITH_COVER)).toEqual([]);
    expect(visiblePages(3, 3, TWO_WITHOUT_COVER)).toEqual([]);
    expect(visiblePages(0, 0, { open: 1, cover: false })).toEqual([]);
    expect(visiblePages(1.5, 3, TWO_WITHOUT_COVER)).toEqual([]);
  });

  it('a one-page book: the cover alone, or the page alone', () => {
    expect(visiblePages(0, 1, TWO_WITH_COVER)).toEqual([0]);
    expect(visiblePages(0, 1, TWO_WITHOUT_COVER)).toEqual([0]);
  });
});

const expectClose = (a: Matrix4x4, b: Matrix4x4) => {
  expect(a).toHaveLength(16);
  a.forEach((value, i) => {
    expect(value).toBeCloseTo(b[i] ?? Number.NaN, 9);
  });
};

/** Applies the matrix to a point (x, y, z), with the perspective division. */
const apply = (m: Matrix4x4, [x, y, z]: readonly [number, number, number]) => {
  const v = (i: number) => m[i] ?? Number.NaN;
  const w = v(3) * x + v(7) * y + v(11) * z + v(15);
  return [
    (v(0) * x + v(4) * y + v(8) * z + v(12)) / w,
    (v(1) * x + v(5) * y + v(9) * z + v(13)) / w,
    (v(2) * x + v(6) * y + v(10) * z + v(14)) / w,
  ];
};

const FLIP: FlipParameters = {
  direction: 'forward',
  progress: 0.3,
  viewWidth: 400,
  pageWidth: 400,
  pageHeight: 300,
  marginX: 0,
  marginY: 0,
  strips: 10,
  perspective: 2400,
  ambient: 0.4,
  gloss: 0.6,
  pagesOnScreen: 1,
  frontImage: 'data:image/svg+xml,%3Csvg%2F%3E',
  backImage: null,
};

/** Two 400 × 300 pages open in an 800 view, the spine at 400. */
const TWO: FlipParameters = {
  ...FLIP,
  pagesOnScreen: 2,
  viewWidth: 800,
  frontImage: 'front.svg',
  backImage: 'back.svg',
};

describe('matrices', () => {
  it('the identity has 1 on the diagonal and is neutral in the product', () => {
    const m = identityMatrix();
    expect(m).toEqual([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const t = translateMatrix(3, 4, 5);
    expect(multiplyMatrices(m, t)).toEqual(t);
    expect(multiplyMatrices(t, m)).toEqual(t);
    expect(composeMatrices()).toEqual(m);
  });

  it('composes in CSS order: the last transform is the first applied', () => {
    expectClose(
      composeMatrices(translateMatrix(10), translateMatrix(5, 2)),
      translateMatrix(15, 2)
    );
    expectClose(composeMatrices(rotateYMatrix(30), rotateYMatrix(60)), rotateYMatrix(90));
    // Rotate and then translate: the translation does not rotate.
    expect(apply(composeMatrices(translateMatrix(10), rotateYMatrix(90)), [1, 0, 0])).toEqual([
      10,
      0,
      expect.closeTo(-1, 9),
    ]);
    // Translate and then rotate: the translation rotates along (x goes to −z).
    const rotated = apply(composeMatrices(rotateYMatrix(90), translateMatrix(10)), [0, 0, 0]);
    expect(rotated[0]).toBeCloseTo(0, 9);
    expect(rotated[2]).toBeCloseTo(-10, 9);
  });

  it('the perspective enlarges what comes closer and shrinks what moves away', () => {
    expect(perspectiveMatrix(2400)[11]).toBeCloseTo(-1 / 2400, 12);
    expect(apply(perspectiveMatrix(1000), [100, 0, 500])[0]).toBeCloseTo(200, 9);
    expect(apply(perspectiveMatrix(1000), [100, 0, -1000])[0]).toBeCloseTo(50, 9);
  });

  it('becomes a string in the CSS matrix3d() format', () => {
    expect(toMatrix3d(identityMatrix())).toBe(
      'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)'
    );
    expect(toMatrix3d(translateMatrix(7, -2, 3))).toBe(
      'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 7, -2, 3, 1)'
    );
  });
});

describe('curve, opacity and measures', () => {
  it('the curve starts and ends at rest and goes through the middle', () => {
    expect(ease(0)).toBe(0);
    expect(ease(0.25)).toBeCloseTo(0.125, 12);
    expect(ease(0.5)).toBe(0.5);
    expect(ease(0.75)).toBeCloseTo(0.875, 12);
    expect(ease(1)).toBe(1);
  });

  it('the leaf fades over the last stretch, in both directions', () => {
    expect(turnOpacity('forward', 0.5)).toBe(1);
    expect(turnOpacity('forward', 0.85)).toBeCloseTo(0.5, 12);
    expect(turnOpacity('forward', 1)).toBeCloseTo(0, 12);
    // Backward, the leaf comes from afar: it starts invisible and appears.
    expect(turnOpacity('backward', 0)).toBeCloseTo(0, 12);
    expect(turnOpacity('backward', 0.15)).toBeCloseTo(0.5, 12);
    expect(turnOpacity('backward', 0.5)).toBe(1);
  });

  it('the strip is one px wider, whole, and there is at least one', () => {
    expect(stripWidth(400, 10)).toBe(41);
    expect(stripWidth(405, 10)).toBe(42);
    expect(stripWidth(400, 0)).toBe(401);
  });

  it('the background image goes in quotes, escaped', () => {
    expect(backgroundImageOf('a.png')).toBe('url("a.png")');
    expect(backgroundImageOf('data:x,"a"\\b\nc')).toBe('url("data:x,\\"a\\"\\\\bc")');
  });
});

describe('stripLighting', () => {
  const gradients = (css: string) => css.match(/linear-gradient\(/g)?.length ?? 0;

  it('with the leaf lying flat there is no shadow; the gloss stays out of focus', () => {
    const css = stripLighting(0, 0, 0.4, 0.6);
    expect(gradients(css)).toBe(2);
    expect(css).toContain('linear-gradient(to right, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0) 25%,');
    expect(css).not.toContain('rgba(255, 255, 255, 0.6)');
  });

  it('at 90° the shadow is all the darkness; at 30° the gloss is full', () => {
    const shadow = stripLighting(90, 0, 0.4, 0);
    const alphas = [...shadow.matchAll(/rgba\(0, 0, 0, ([^)]+)\)/g)].map(m => Number(m[1]));
    expect(alphas).toHaveLength(5);
    for (const alpha of alphas) expect(alpha).toBeCloseTo(0.6, 12);
    expect(stripLighting(30, 0, 1, 0.6)).toBe(
      'linear-gradient(to right, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.6) 25%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0.6) 75%, rgba(255, 255, 255, 0.6))'
    );
  });

  it('with no shadow (ambient 1) and no gloss (0), there is no light to draw', () => {
    expect(gradients(stripLighting(45, 5, 1, 0.6))).toBe(1);
    expect(gradients(stripLighting(45, 5, 0.4, 0))).toBe(1);
    expect(stripLighting(45, 5, 1, 0)).toBe('');
  });
});

describe('leaf strips', () => {
  it('each face has as many strips as asked, with unique keys', () => {
    expect(faceStrips('front', FLIP)).toHaveLength(10);
    expect(faceStrips('back', FLIP)).toHaveLength(10);
    expect(faceStrips('front', { ...FLIP, strips: 4 })).toHaveLength(4);
    const all = flipStrips(FLIP);
    expect(all).toHaveLength(20);
    expect(new Set(all.map(s => s.key)).size).toBe(20);
  });

  it('the front carries the page, piece by piece; the back is plain', () => {
    const front = faceStrips('front', FLIP);
    expect(front[0]?.background).toBe(`url("${FLIP.frontImage}")`);
    expect(front.map(s => s.backgroundPosition)).toEqual(
      Array.from({ length: 10 }, (_, i) => `${(i / 9) * 100}% 0px`)
    );
    expect(faceStrips('back', FLIP).every(s => s.background === null)).toBe(true);
    expect(faceStrips('front', { ...FLIP, strips: 1 })[0]).toMatchObject({
      backgroundPosition: '0% 0px',
    });
  });

  it('at the start the leaf lies flat; in the middle, curled towards the viewer', () => {
    const flat = faceStrips('front', { ...FLIP, progress: 0 });
    expect(flat.every(s => s.z === 0)).toBe(true);
    expect(flat[3]?.transform).toMatch(/^matrix3d\((-?[\d.e-]+, ){15}/);
    const curled = faceStrips('front', { ...FLIP, progress: 0.5 });
    const zs = curled.map(s => s.z);
    expect(zs[0]).toBe(0);
    // Half a flip: the leaf is a semicircle, and the free edge is at the top.
    expect(zs.at(-1)).toBeGreaterThan(200);
    expect(zs).toEqual([...zs].sort((a, b) => a - b));
  });

  it('one page at a time, backward is the forward flip run in reverse', () => {
    expect(flipStrips({ ...FLIP, direction: 'backward', progress: 0.2 })).toEqual(
      flipStrips({ ...FLIP, progress: 0.8 })
    );
  });
});

describe('strips with two pages open', () => {
  const spans = (face: 'front' | 'back', parameters: FlipParameters) => {
    const { min, max } = horizontalExtent(faceStrips(face, parameters));
    return [Math.round(min), Math.round(max)];
  };

  it('forward, the right page leaves and the next one lies down on the left', () => {
    const start = { ...TWO, progress: 0 };
    expect(spans('front', start)).toEqual([400, 800]);
    expect(spans('back', { ...TWO, progress: 1 })).toEqual([0, 400]);
    expect(faceStrips('front', start)[0]?.background).toBe('url("front.svg")');
    expect(faceStrips('back', start)[0]?.background).toBe('url("back.svg")');
  });

  it('backward, the left page leaves and the previous one lies down on the right', () => {
    const start = { ...TWO, direction: 'backward' as const, progress: 0 };
    expect(spans('front', start)).toEqual([0, 400]);
    expect(spans('back', { ...start, progress: 1 })).toEqual([400, 800]);
  });

  it('the two directions mirror each other across the spine (within 1 px)', () => {
    const forward = faceStrips('front', { ...TWO, progress: 0.3 });
    const backward = faceStrips('front', {
      ...TWO,
      direction: 'backward',
      progress: 0.3,
    });
    // The strip by the spine is the first on one side and the last on the other.
    forward.forEach((strip, i) => {
      const mirror = backward[backward.length - 1 - i];
      expect(800 - (mirror?.maxX ?? 0)).toBeCloseTo(strip.minX, 0);
    });
  });

  it('the leaf does not fade: it stays whole until it lies on the other side', () => {
    expect(turnOpacity('forward', 0.9, 2)).toBe(1);
    expect(turnOpacity('backward', 0.1, 2)).toBe(1);
  });

  it('the extent of no strips is empty; the projection follows the perspective', () => {
    expect(horizontalExtent([])).toEqual({
      min: Number.POSITIVE_INFINITY,
      max: Number.NEGATIVE_INFINITY,
    });
    expect(projectX(translateMatrix(10), 5)).toBe(15);
    expect(
      projectX(composeMatrices(perspectiveMatrix(1000), translateMatrix(0, 0, 500)), 100)
    ).toBeCloseTo(200, 9);
  });
});

describe('the spine at the top', () => {
  it('the flip space swaps the width and the height; on the side, it is the screen', () => {
    const screen = { width: 300, height: 800 };
    expect(sizeInFlipSpace('top', screen)).toEqual({ width: 800, height: 300 });
    expect(sizeInFlipSpace('side', screen)).toBe(screen);
  });

  it('with the spine at the top, the vertical drag turns the leaf and the horizontal one does not', () => {
    // Up is towards the next page, as left is on the side.
    expect(dragInFlipSpace('top', 4, -60)).toEqual({ along: -60, across: 4 });
    expect(dragInFlipSpace('side', -60, 4)).toEqual({ along: -60, across: 4 });
  });

  it('the reflection across the diagonal swaps x and y, and undoes itself', () => {
    const [a, b, c, d] = /matrix\(([^)]+)\)/.exec(TRANSPOSE)?.[1]?.split(',').map(Number) ?? [
      NaN,
      NaN,
      NaN,
      NaN,
    ];
    // (x, y) → (a·x + c·y, b·x + d·y)
    expect([a * 3 + c * 7, b * 3 + d * 7]).toEqual([7, 3]);
    expect(a * a + c * b).toBe(1);
  });

  it('the position of a strip piece swaps its two values', () => {
    expect(transposedPosition('40% 0px')).toBe('0px 40%');
    expect(transposedPosition('0% 0px')).toBe('0px 0%');
  });
});
