import { describe, expect, it } from 'vitest';
import { focalPointOfBox } from './focal-point-of-box';

const FULL_HD = { width: 1920, height: 1080 };

describe('focalPointOfBox', () => {
  it('centres the focus on the middle of the box, as a fraction of the image', () => {
    const focus = focalPointOfBox({ height: 60, width: 200, x: 1200, y: 400 }, FULL_HD);

    expect(focus.x).toBeCloseTo(1300 / 1920, 6);
    expect(focus.y).toBeCloseTo(430 / 1080, 6);
  });

  /*
   * The radius reaches the corners of the box: it is the half diagonal, on the
   * scale of the shorter side of the image, so the whole subject fits the crop.
   */
  it('the radius reaches the corners of the box', () => {
    const focus = focalPointOfBox({ height: 60, width: 200, x: 1200, y: 400 }, FULL_HD);

    expect(focus.radius).toBeCloseTo(Math.hypot(100, 30) / 1080, 6);
  });

  it('a box over the whole image gives the centre', () => {
    const focus = focalPointOfBox({ height: 1080, width: 1920, x: 0, y: 0 }, FULL_HD);

    expect(focus).toMatchObject({ x: 0.5, y: 0.5 });
  });
});
