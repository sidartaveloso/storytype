/*
 * Adapted from flipbook-vue 1.0.0-beta.4 (https://github.com/ts1/flipbook-vue),
 * MIT, © 2019-2023 Takeshi Sone; see
 * ../../components/molecules/flip-book/LICENSE-FLIPBOOK-VUE.md.
 *
 * The maths of the turning page, with no Vue or DOM: the 4×4 matrices (in
 * place of the rematrix package the original uses), the animation curve, the
 * light and the strips the leaf splits into as it curves, with one page open
 * or two (the spine in the middle). Reading goes to the right.
 *
 * And which pages the book shows together. With two open, the pages go in
 * pairs (left, right); with a cover, the first stands alone on the right, like
 * the original's `pages[0] === null`, and the last may stand alone on the left.
 */
import type {
  Binding,
  DragInFlipSpace,
  FlipDirection,
  FlipParameters,
  HorizontalExtent,
  LeafFace,
  LeafStrip,
  Matrix4x4,
  PagesOnScreen,
  PaginationOptions,
  Size,
} from './page-flip.types';

/*
 * The spine at the top is the spine on the side seen across the diagonal: the
 * leaf is drawn as in a side-bound book, in a "flip space" where x and y are
 * swapped, and a 2D reflection across the diagonal brings it upright. The
 * same reflection, applied again to the page images, sets them the right way
 * round: it undoes itself.
 */

/** The CSS reflection across the diagonal: (x, y) becomes (y, x). With `transform-origin: 0 0`. */
export const TRANSPOSE = 'matrix(0, 1, 1, 0, 0, 0)';

/** The size in flip space: with the spine at the top, the width and the height swap. */
export function sizeInFlipSpace(binding: Binding, size: Size): Size {
  return binding === 'top' ? { width: size.height, height: size.width } : size;
}

/** A drag on screen, in flip space: with the spine at the top, the vertical turns the leaf. */
export function dragInFlipSpace(binding: Binding, dx: number, dy: number): DragInFlipSpace {
  return binding === 'top' ? { along: dy, across: dx } : { along: dx, across: dy };
}

/** A `background-position` of two values, with them swapped (`40% 0px` becomes `0px 40%`). */
export function transposedPosition(position: string): string {
  const [x = '0px', y = '0px'] = position.trim().split(/\s+/);
  return `${y} ${x}`;
}

/**
 * The pages visible together with `page` (zero-based indices, from left to
 * right), in a book of `total` pages. Outside the book, none.
 */
export function visiblePages(
  page: number,
  total: number,
  options: PaginationOptions
): readonly number[] {
  if (!Number.isInteger(page) || page < 0 || page >= total) return [];
  if (options.open === 1) return [page];
  const cover = options.cover ? 1 : 0;
  const left = Math.floor((page + cover) / 2) * 2 - cover;
  return [left, left + 1].filter(p => p >= 0 && p < total);
}

const DEGREES_PER_RADIAN = 180 / Math.PI;

export function identityMatrix(): Matrix4x4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

/** The product a·b: applying the result is applying b and then a. */
export function multiplyMatrices(a: Matrix4x4, b: Matrix4x4): Matrix4x4 {
  const product: number[] = [];
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let k = 0; k < 4; k++) {
        sum += (a[k * 4 + row] ?? 0) * (b[column * 4 + k] ?? 0);
      }
      product[column * 4 + row] = sum;
    }
  }
  return product;
}

/** The matrices in the order CSS writes them: composeMatrices(a, b, c) = a·b·c. */
export function composeMatrices(...matrices: readonly Matrix4x4[]): Matrix4x4 {
  return matrices.reduce(multiplyMatrices, identityMatrix());
}

export function translateMatrix(x: number, y = 0, z = 0): Matrix4x4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
}

/** The CSS `rotateY()`: with a positive angle, the x axis goes to −z. */
export function rotateYMatrix(degrees: number): Matrix4x4 {
  const angle = degrees / DEGREES_PER_RADIAN;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [cos, 0, -sin, 0, 0, 1, 0, 0, sin, 0, cos, 0, 0, 0, 0, 1];
}

/** The CSS `perspective()`. */
export function perspectiveMatrix(distance: number): Matrix4x4 {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / distance, 0, 0, 0, 1];
}

/** Where the point (x, 0, 0) lands horizontally, after the perspective. */
export function projectX(matrix: Matrix4x4, x: number): number {
  const m = (i: number) => matrix[i] ?? 0;
  return (x * m(0) + m(12)) / (x * m(3) + m(15));
}

export function toMatrix3d(matrix: Matrix4x4): string {
  return `matrix3d(${matrix.join(', ')})`;
}

/** The curve of the automatic flip: speeds up in the first half and slows down in the second. */
export function ease(x: number): number {
  const easeIn = (t: number) => t ** 2;
  const easeOut = (t: number) => 1 - easeIn(1 - t);
  return x < 0.5 ? easeIn(x * 2) / 2 : 0.5 + easeOut((x - 0.5) * 2) / 2;
}

const LIGHT_POINTS = [-0.5, -0.25, 0, 0.25, 0.5] as const;
const STOPS = ['', ' 25%', ' 50%', ' 75%', ''] as const;
/** The gloss has two focal points, at ±30° from the leaf, and is narrow (cosine to the 200th). */
const GLOSS_FOCUS_DEGREES = 30;
const GLOSS_NARROWNESS = 200;

const gradient = (colour: string, alphas: readonly number[]): string =>
  `linear-gradient(to right, ${alphas
    .map((alpha, i) => `rgba(${colour}, ${alpha})${STOPS[i] ?? ''}`)
    .join(', ')})`;

/**
 * The light of a strip rotated `rotation` degrees and `deltaRotation` degrees
 * wide: the shadow (the diffuse light, which the ambient light softens) and
 * the gloss (the specular light), as gradients from the left to the right of
 * the strip.
 */
export function stripLighting(
  rotation: number,
  deltaRotation: number,
  ambient: number,
  gloss: number
): string {
  const gradients: string[] = [];
  if (ambient < 1) {
    const darkness = 1 - ambient;
    const diffuse = LIGHT_POINTS.map(
      d => (1 - Math.cos((rotation - deltaRotation * d) / DEGREES_PER_RADIAN)) * darkness
    );
    gradients.push(gradient('0, 0, 0', diffuse));
  }
  if (gloss > 0) {
    const reflection = (degrees: number) =>
      Math.cos(degrees / DEGREES_PER_RADIAN) ** GLOSS_NARROWNESS;
    const specular = LIGHT_POINTS.map(
      d =>
        Math.max(
          reflection(rotation + GLOSS_FOCUS_DEGREES - deltaRotation * d),
          reflection(rotation - GLOSS_FOCUS_DEGREES - deltaRotation * d)
        ) * gloss
    );
    gradients.push(gradient('255, 255, 255', specular));
  }
  return gradients.join(', ');
}

/**
 * With one page at a time, the backward flip is the forward one in reverse:
 * the leaf coming back is the one that had gone. Hence the direction and the
 * progress of what is drawn. With two pages, each direction has its own leaf.
 */
const drawnFlip = (
  pagesOnScreen: PagesOnScreen,
  direction: FlipDirection,
  progress: number
): { readonly direction: FlipDirection; readonly progress: number } =>
  pagesOnScreen === 1 && direction === 'backward'
    ? { direction: 'forward', progress: 1 - progress }
    : { direction, progress };

/**
 * With one page at a time, the leaf fades out over the last stretch of the
 * flip (from 0.7 to 1); with two, it lies down on the other page and does not
 * fade.
 */
export function turnOpacity(
  direction: FlipDirection,
  progress: number,
  pagesOnScreen: PagesOnScreen = 1
): number {
  if (pagesOnScreen === 2) return 1;
  const p = drawnFlip(pagesOnScreen, direction, progress).progress;
  return p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
}

const stripCount = (strips: number): number => Math.max(1, Math.round(strips));

/** The width, in whole px, of each strip: one px more, so no gap opens. */
export function stripWidth(pageWidth: number, strips: number): number {
  return Math.ceil(pageWidth / stripCount(strips) + 1);
}

/** The `background-image` of a URL, in quotes (SVG data URLs included). */
export function backgroundImageOf(url: string): string {
  const escaped = url.replace(/[\n\r]/g, '').replace(/["\\]/g, '\\$&');
  return `url("${escaped}")`;
}

/**
 * Where the face is drawn lying flat, and whether it rotates around its right
 * edge (the spine on its right) or its left one.
 */
function faceLayout(
  face: LeafFace,
  direction: FlipDirection,
  parameters: FlipParameters
): { readonly pageX: number; readonly originOnRight: boolean } {
  const { marginX, pageWidth, viewWidth } = parameters;
  const spine = viewWidth / 2;
  if (parameters.pagesOnScreen === 1) {
    // The back sits to the left of the page, and the spine is its right edge.
    return face === 'back'
      ? { pageX: marginX - pageWidth, originOnRight: true }
      : { pageX: marginX, originOnRight: false };
  }
  // With two, the face on the right-hand page rotates around its left edge.
  const onRight = (face === 'front') === (direction === 'forward');
  return onRight ? { pageX: spine, originOnRight: false } : { pageX: marginX, originOnRight: true };
}

/**
 * The strips of one face of the turning leaf. In the first half of the flip
 * the leaf curls over itself, held at the spine; in the second, it rotates
 * around the spine until it lies on the other side, uncurling. Each strip is a
 * straight piece, tangent to the curve, with the light of its angle.
 */
export function faceStrips(face: LeafFace, parameters: FlipParameters): readonly LeafStrip[] {
  const n = stripCount(parameters.strips);
  const width = parameters.pageWidth;
  const { direction, progress } = drawnFlip(
    parameters.pagesOnScreen,
    parameters.direction,
    parameters.progress
  );
  const back = face === 'back';
  const { pageX, originOnRight } = faceLayout(face, direction, parameters);

  const inView = composeMatrices(
    translateMatrix(parameters.viewWidth / 2),
    perspectiveMatrix(parameters.perspective),
    translateMatrix(-parameters.viewWidth / 2),
    translateMatrix(pageX, parameters.marginY)
  );
  let pageRotation = progress > 0.5 ? -(progress - 0.5) * 2 * 180 : 0;
  if (direction === 'backward') pageRotation = -pageRotation;
  if (back) pageRotation += 180;
  let pageMatrix = inView;
  if (pageRotation) {
    pageMatrix = originOnRight
      ? composeMatrices(
          inView,
          translateMatrix(width),
          rotateYMatrix(pageRotation),
          translateMatrix(-width)
        )
      : composeMatrices(inView, rotateYMatrix(pageRotation));
  }

  // The total angle of the curve: grows to π in the middle of the flip and goes back to zero.
  let theta = progress < 0.5 ? progress * 2 * Math.PI : (1 - (progress - 0.5) * 2) * Math.PI;
  if (theta === 0) theta = 1e-9;
  const radius = width / theta;
  const deltaRadian = theta / n;
  let deltaTurn = deltaRadian * DEGREES_PER_RADIAN;
  let turn = originOnRight ? -theta * DEGREES_PER_RADIAN + deltaTurn / 2 : deltaTurn / 2;
  if (back) {
    turn = -turn;
    deltaTurn = -deltaTurn;
  }
  const image = back ? parameters.backImage : parameters.frontImage;
  const background = image === null ? null : backgroundImageOf(image);
  const realStripWidth = width / n;

  const strips: LeafStrip[] = [];
  let radian = 0;
  for (let i = 0; i < n; i++) {
    const angle = originOnRight ? theta - radian : radian;
    const xOnCurve = Math.sin(angle) * radius;
    const x = originOnRight ? width - xOnCurve : xOnCurve;
    const zOnCurve = (1 - Math.cos(angle)) * radius;
    const z = back ? -zOnCurve : zOnCurve;
    const matrix = composeMatrices(pageMatrix, translateMatrix(x, 0, z), rotateYMatrix(-turn));
    const x0 = projectX(matrix, 0);
    const x1 = projectX(matrix, realStripWidth);
    strips.push({
      key: `${face}-${i}`,
      background,
      lighting: stripLighting(pageRotation - turn, deltaTurn, parameters.ambient, parameters.gloss),
      backgroundPosition: `${n === 1 ? 0 : (i / (n - 1)) * 100}% 0px`,
      transform: toMatrix3d(matrix),
      z: Math.abs(Math.round(z)),
      minX: Math.min(x0, x1),
      maxX: Math.max(x0, x1),
    });
    radian += deltaRadian;
    turn += deltaTurn;
  }
  return strips;
}

/** From where to where the strips reach horizontally; with no strips, from +∞ to −∞. */
export function horizontalExtent(strips: readonly LeafStrip[]): HorizontalExtent {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const strip of strips) {
    min = Math.min(min, strip.minX);
    max = Math.max(max, strip.maxX);
  }
  return { min, max };
}

/** The strips of both faces of the turning leaf: the front and the back. */
export function flipStrips(parameters: FlipParameters): readonly LeafStrip[] {
  return [...faceStrips('front', parameters), ...faceStrips('back', parameters)];
}
