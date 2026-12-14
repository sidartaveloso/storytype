import type { FocalPoint } from './FocalImage.types';

/** A box in pixels of the image, the way a detector reports where a subject is. */
export interface BoxInPixels {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface DimensionsInPixels {
  readonly width: number;
  readonly height: number;
}

/**
 * The `FocalPoint` that keeps the whole box inside the crop: the centre of the
 * box as a fraction of the image, and a radius that reaches its corners, on the
 * scale of the shorter side of the image.
 */
export function focalPointOfBox(box: BoxInPixels, dimensions: DimensionsInPixels): FocalPoint {
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  return {
    radius:
      Math.hypot(box.width / 2, box.height / 2) / Math.min(dimensions.width, dimensions.height),
    x: centerX / dimensions.width,
    y: centerY / dimensions.height,
  };
}
