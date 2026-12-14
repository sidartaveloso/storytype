import type {
  FocalImageEmits,
  FocalImageModels,
  FocalImageProps,
  FocalImageType,
} from './FocalImage.types';
import { focalPointOfBox } from './focal-point-of-box';

// ---------------------------------------------------------------------------
// Sample pictures — drawn here, as `data:` URIs
// ---------------------------------------------------------------------------

export interface SampleImageOptions {
  /** Width of the drawing, in pixels of the `viewBox`. */
  width?: number;
  /** Height of the drawing. */
  height?: number;
  /**
   * What is written in the middle. Without it, the size (`800×600`), which is
   * what one wants to check in an image story.
   */
  caption?: string;
  /**
   * The hue, in degrees, to tell one picture from another in a list. Same hue,
   * same drawing — that is how one sees that a carousel moved to another item.
   */
  hue?: number;
}

/**
 * A sample picture as a `data:` URI: it loads at once and never leaves the
 * machine, so a story does not depend on the network or on someone else's
 * placeholder service. It is nobody's photo: a rectangle with a horizon, a sun
 * and its size written on it — enough to see framing, crop and proportion.
 *
 * ```ts
 * const PICTURE = sampleImage({ width: 800, height: 600, caption: 'Wide view' });
 * ```
 */
export function sampleImage({
  width = 800,
  height = 600,
  caption,
  hue = 210,
}: SampleImageOptions = {}): string {
  const text = caption ?? `${width}×${height}`;
  const horizon = Math.round(height * 0.62);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
    `viewBox="0 0 ${width} ${height}">` +
    `<rect width="${width}" height="${height}" fill="hsl(${hue} 38% 78%)"/>` +
    `<rect y="${horizon}" width="${width}" height="${height - horizon}" ` +
    `fill="hsl(${hue} 24% 46%)"/>` +
    `<circle cx="${Math.round(width * 0.78)}" cy="${Math.round(height * 0.26)}" ` +
    `r="${Math.round(Math.min(width, height) * 0.1)}" fill="hsl(${(hue + 150) % 360} 70% 70%)"/>` +
    `<text x="${Math.round(width / 2)}" y="${Math.round(height / 2)}" ` +
    `font-family="monospace" font-size="${Math.round(Math.min(width, height) * 0.09)}" ` +
    `text-anchor="middle" fill="hsl(${hue} 30% 20%)">${text}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * An image address that **fails at once, without leaving the machine**.
 *
 * A made-up host name would measure the DNS resolver, not the component: behind
 * a captive portal or a wildcard DNS the invented name either takes for ever or
 * **resolves**, and the story of the ERROR becomes the story of the loading. A
 * broken `data:` fires the same `error`, by failing to decode.
 */
export const BROKEN_IMAGE = 'data:image/png;base64,THIS-IS-NOT-A-PNG';

/**
 * The landscape of the focal-point stories: 1920×1080, with one clear subject —
 * a hot-air balloon high on the right — so that a crop that follows the focal
 * point is plain to see.
 */
export const SAMPLE_SCENE = {
  width: 1920,
  height: 1080,
  /** The box around the balloon, in pixels of the picture. */
  subject: { x: 1440, y: 120, width: 200, height: 260 },
} as const;

/** The landscape of `SAMPLE_SCENE`, as a `data:` URI. */
export function sampleScene(): string {
  const { width, height, subject } = SAMPLE_SCENE;
  const cx = subject.x + subject.width / 2;
  const top = subject.y;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" ` +
    `viewBox="0 0 ${width} ${height}">` +
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#7fb4e6"/><stop offset="1" stop-color="#e8f1f8"/>' +
    '</linearGradient></defs>' +
    `<rect width="${width}" height="${height}" fill="url(#sky)"/>` +
    /* the sun and two clouds */
    '<circle cx="330" cy="210" r="90" fill="#fde68a"/>' +
    '<ellipse cx="820" cy="250" rx="170" ry="46" fill="#ffffff" opacity=".85"/>' +
    '<ellipse cx="960" cy="290" rx="120" ry="34" fill="#ffffff" opacity=".85"/>' +
    /* far hills, near hills, a lake */
    '<path d="M0 760 L320 520 L620 700 L940 470 L1300 720 L1620 560 L1920 740 L1920 1080 L0 1080 Z" fill="#6b8fb0"/>' +
    '<path d="M0 860 Q480 700 960 850 T1920 820 L1920 1080 L0 1080 Z" fill="#4f8a5b"/>' +
    '<ellipse cx="620" cy="980" rx="430" ry="60" fill="#9cc7e4"/>' +
    /* three trees */
    '<path d="M1180 900 l50 -130 l50 130 Z M1290 920 l44 -110 l44 110 Z M240 930 l56 -150 l56 150 Z" fill="#2f6b43"/>' +
    /* the subject: a hot-air balloon */
    `<ellipse cx="${cx}" cy="${top + 100}" rx="100" ry="100" fill="#e2503f"/>` +
    `<path d="M${cx - 34} ${top + 6} Q${cx - 70} ${top + 100} ${cx - 34} ${top + 194} ` +
    `L${cx + 34} ${top + 194} Q${cx + 70} ${top + 100} ${cx + 34} ${top + 6} Z" fill="#fbbf24"/>` +
    `<path d="M${cx - 62} ${top + 178} L${cx - 22} ${top + 226} M${cx + 62} ${top + 178} ` +
    `L${cx + 22} ${top + 226}" stroke="#5b4636" stroke-width="5"/>` +
    `<rect x="${cx - 26}" y="${top + 224}" width="52" height="36" rx="5" fill="#8a5a33"/>` +
    '</svg>';
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * The focal point on the SUBJECT of `SAMPLE_SCENE`, derived from its box the
 * way one would from a detection: the centre of the box and a radius that
 * covers its half diagonal, relative to the shorter side (rounded up).
 */
export const SUBJECT_FOCAL_POINT = (() => {
  const focus = focalPointOfBox(SAMPLE_SCENE.subject, SAMPLE_SCENE);
  return { x: focus.x, y: focus.y, radius: Math.ceil((focus.radius ?? 0) * 100) / 100 }; // ≈ 0.16
})();

export const generateMockData = (): FocalImageType => {
  const props: FocalImageProps = {
    image: sampleImage({ width: 800, height: 600 }),
    alt: 'Sample image',
    width: '100%',
    height: 'auto',
    fit: 'contain',
  };

  const models: FocalImageModels = {};
  const emits: FocalImageEmits = {} as FocalImageEmits;

  return {
    props,
    models,
    emits,
  } satisfies FocalImageType as FocalImageType;
};

// ---------------------------------------------------------------------------
// Synthetic test image — designed to make focal point cropping observable
// ---------------------------------------------------------------------------

/**
 * Single source of truth for the synthetic test image.
 *
 * The image is a **solid blue field with one amber/yellow ball** at a
 * known normalised position.  This design makes the test crystal-clear:
 *
 * - Without focal point → small yellow dot on a large blue background
 * - With focal point AT the ball → the ball fills (and dominates) the output
 *
 * ```
 * 800 × 600 px
 * ┌─────────────────────────────────────────┐
 * │  deep-blue background (#1e3a8a)         │
 * │                                         │
 * │                         ●  ← (0.70,0.65)│
 * │                       amber             │
 * │                       #fbbf24           │
 * └─────────────────────────────────────────┘
 * ```
 *
 * Expected behaviour:
 * - `focalPoint = { x: 0.70, y: 0.65, radius: 0.133 }`
 * - Center pixel of the processed output ≈ `#fbbf24` (amber)
 */
export const SYNTHETIC_IMAGE_CONFIG = {
  /** Generated image dimensions (4:3 ratio) */
  width: 800,
  height: 600,
  /** Solid background — sharply distinct from the target ball */
  backgroundColor: '#1e3a8a',
  target: {
    /** Amber/yellow ball fill colour */
    color: '#fbbf24',
    /** Normalised horizontal centre (0 = left, 1 = right) */
    nx: 0.7,
    /** Normalised vertical centre   (0 = top,  1 = bottom) */
    ny: 0.65,
    /** Radius in pixels for drawing */
    radiusPx: 80,
    /**
     * Radius for the `focalPoint` prop (0–1, relative to min dimension).
     * = radiusPx / min(width, height) = 80 / 600 ≈ 0.133
     */
    radiusNormalized: 0.133,
    /**
     * Padding for the `focalPoint` prop (0–1, same scale as radius).
     *
     * With radius=0.133 (80px) and padding=0.05 (30px):
     *   desiredHalf = 110px
     *   container 200×300 → ratio 2/3 → halfWidth=110, halfHeight=165
     *   sourceWidth=220, sourceHeight=330
     *   scaleX = 200/220 = 0.909
     *   ball radius in canvas ≈ 80 × 0.909 = 72.7 px  (fills ~73% of half)
     */
    paddingNormalized: 0.05,
  },
  /**
   * Safe sampling point for play-function pixel assertions.
   *
   * With `drawFocalPoint` active the component draws a red crosshair at the
   * canvas centre (0.5, 0.5). The safe point is diagonal, inside the amber
   * ball but clear of all crosshair lines.
   *
   * Geometry with padding=0.05 (sourceWidth=220, canvas 200×300):
   *   ball radius in canvas ≈ 72.7 px, centred at (100, 150)
   *   crosshair: x=99–101 (vertical), y=149–151 (horizontal)
   *
   *   sample (0.40, 0.40) → pixel (80, 120)
   *   distance from centre = √(20²+30²) ≈ 36 px  < 72.7 px  ✓
   *   not on crosshair lines                               ✓
   */
  safeSamplePoint: { nx: 0.4, ny: 0.4 },
} as const;

// ---------------------------------------------------------------------------
// Edge-case configurations for focal point testing
// ---------------------------------------------------------------------------

/**
 * Focal point **asymmetrically close to the left edge** (0.08, 0.5).
 *
 * ### Why this geometry forces visible clamping
 *
 * In **maximise mode** (`padding: undefined`) the algorithm expands the crop
 * as far as possible.  With `containerRatio = 200/300 ≈ 0.667`:
 *
 * ```
 * focalX = 0.08 × 800 = 64px
 * maxHalfWidth  = min(64, 736) = 64px   ← limited by the left edge
 * maxHalfHeight = min(300, 300) = 300px  (vertically centred)
 *
 * halfWidth  = max(radius=60, maxHalfWidth=64) = 64
 * halfHeight = 64 / 0.667 ≈ 96  ≤ 300 ✔
 * sourceWidth = 128px,  sourceHeight = 192px
 *
 * sourceX = 64 - 64 = 0   ← clamp triggers (centring would give -0, ok here)
 * sourceY = 300 - 96 = 204
 * ```
 *
 * Result: the crop window is **flush against the left edge** — the ball
 * appears in the **left portion** of the output and the blue background
 * fills the right side.
 */
export const EDGE_CASE_CORNER = {
  width: 800,
  height: 600,
  backgroundColor: '#1e3a8a',
  target: {
    color: '#f59e0b',
    /** 8% from left, vertically centred — asymmetric proximity to left edge */
    nx: 0.08,
    ny: 0.5,
    radiusPx: 60,
    radiusNormalized: 0.1, // 60/600
    /** undefined → maximise mode so the crop expands until clamped */
    paddingNormalized: undefined as unknown as number,
  },
  /** Near left edge: ball should be visible here */
  ballSamplePoint: { nx: 0.15, ny: 0.5 },
  /** Near right edge: should be blue background (crop doesn't reach there) */
  bgSamplePoint: { nx: 0.85, ny: 0.5 },
} as const;

/**
 * Focal point at corner (0.05, 0.05) with a very large padding that forces
 * the crop window to extend **well beyond** the image boundary on two sides.
 *
 * This config is used to test the overflow of an `intended` viewport — the
 * component must draw the image in the correct sub-region of the canvas and
 * fill the remaining area with `padColor`, rather than either clipping or
 * stretching.
 *
 * ### Geometry (container 200×300, ratio ≈ 0.667)
 * ```
 * focalX = 0.05 × 800 = 40px,  focalY = 0.05 × 600 = 30px
 * radius  = 50px,  padding = 0.4 → paddingPx = 240px
 * desiredHalf = 290px
 *
 * halfWidth  = 290px   (container ratio < 1 → halfWidth = desiredHalf)
 * halfHeight = 290 / 0.667 ≈ 435px
 *
 * sourceX = 40 - 290 = -250px  (☞ 250px of pad on the LEFT)
 * sourceY = 30 - 435 = -405px  (☞ 405px of pad on the TOP)
 * sourceX + sourceWidth  = -250 + 580 = 330px  ≤ 800 ✔
 * sourceY + sourceHeight = -405 + 870 = 465px  ≤ 600 ✔
 * ```
 *
 * ### Expected canvas layout (200×300 output)
 * ```
 *  padLeft  = 250/580 × 200 ≈  86px   (43% of width  = padColor)
 *  padTop   = 405/870 × 300 ≈ 140px   (47% of height = padColor)
 *  image region starts at dst (86, 140)
 * ```
 *
 * ### Test contract
 * - pixel (0.1, 0.1) ≈ padColor `#0f172a` (top-left pad zone)
 * - pixel (0.7, 0.7) ≈ amber `#f59e0b` (ball visible in image region)
 */
export const EDGE_CASE_OVERFLOW = {
  width: 800,
  height: 600,
  backgroundColor: '#1e3a8a',
  padColor: '#0f172a', // slate-900 — visually distinct from both ball and bg
  target: {
    color: '#f59e0b',
    nx: 0.05,
    ny: 0.05,
    radiusPx: 50,
    radiusNormalized: 0.083, // 50/600
    paddingNormalized: 0.4, // 240px — forces large overflow on left+top
  },
  /** Top-left corner of output: should be padColor (overflow region) */
  padSamplePoint: { nx: 0.1, ny: 0.1 },
  /** Lower-right area: image is present, ball should be here */
  ballSamplePoint: { nx: 0.7, ny: 0.7 },
} as const;

/**
 * Focal point at the **center** (0.5, 0.5) — the trivially-correct case.
 *
 * No clamping occurs; the crop is perfectly symmetric.  The processed
 * output center must be the ball color.
 */
export const EDGE_CASE_CENTER = {
  width: 800,
  height: 600,
  backgroundColor: '#1e3a8a',
  target: {
    color: '#10b981', // emerald — distinct from the main config amber
    nx: 0.5,
    ny: 0.5,
    radiusPx: 80,
    radiusNormalized: 0.133,
    paddingNormalized: 0.05,
  },
  safeSamplePoint: { nx: 0.4, ny: 0.4 },
} as const;

/** The 2d context of a canvas, or an error that says where it was missing. */
function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('FocalImage mock: 2d canvas context not available');
  return ctx;
}

/**
 * Creates a synthetic test image for a given edge-case config.
 *
 * Accepts any config that has the same shape as `SYNTHETIC_IMAGE_CONFIG`
 * (width, height, backgroundColor, target.{color, nx, ny, radiusPx}).
 */
export function createSyntheticTestImageFrom(config: {
  width: number;
  height: number;
  backgroundColor: string;
  target: { color: string; nx: number; ny: number; radiusPx: number };
}): string {
  const { width, height, backgroundColor, target } = config;
  const cx = target.nx * width;
  const cy = target.ny * height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = contextOf(canvas);

  // Background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle 10% grid
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo((i / 10) * width, 0);
    ctx.lineTo((i / 10) * width, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, (i / 10) * height);
    ctx.lineTo(width, (i / 10) * height);
    ctx.stroke();
  }

  // Ball
  ctx.beginPath();
  ctx.arc(cx, cy, target.radiusPx, 0, Math.PI * 2);
  ctx.fillStyle = target.color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Crosshair at ball centre
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  const s = 14;
  ctx.beginPath();
  ctx.moveTo(cx - s, cy);
  ctx.lineTo(cx + s, cy);
  ctx.moveTo(cx, cy - s);
  ctx.lineTo(cx, cy + s);
  ctx.stroke();

  // Label
  ctx.font = `bold ${Math.round(width / 52)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(`(${target.nx}, ${target.ny})`, cx + 1, cy - target.radiusPx - 10 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`(${target.nx}, ${target.ny})`, cx, cy - target.radiusPx - 10);

  return canvas.toDataURL('image/png');
}

/** Parses a CSS hex colour (#rrggbb) to {r, g, b}. */
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}

/**
 * Samples the RGBA value at a *normalised* position (nx, ny ∈ [0, 1])
 * from an `HTMLImageElement` by rendering it into an off-screen canvas
 * at its intrinsic/natural dimensions.
 *
 * **Async** — it requires `img.complete` before drawing, so the pixel is
 * guaranteed to be available regardless of when the browser finalises the
 * bitmap, even for freshly-set data URL sources.
 *
 * @param img  - The image element (src must already be set)
 * @param nx   - Horizontal: 0 = left edge, 1 = right edge, 0.5 = centre
 * @param ny   - Vertical:   0 = top  edge, 1 = bottom edge, 0.5 = centre
 */
export async function samplePixel(
  img: HTMLImageElement,
  nx: number,
  ny: number
): Promise<{ r: number; g: number; b: number; a: number }> {
  // A synchronous guard instead of img.decode(): inside the instrumented runner
  // of Storybook decode() may never settle and hangs the waitFor. With the img
  // complete, drawImage decodes synchronously; if it has not loaded yet, this
  // throws and lets the waitFor of the play function try again.
  if (!img.complete || !img.naturalWidth) {
    throw new Error('samplePixel: image not loaded yet');
  }

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = contextOf(canvas);
  ctx.drawImage(img, 0, 0);
  const px = Math.max(0, Math.min(w - 1, Math.floor(nx * w)));
  const py = Math.max(0, Math.min(h - 1, Math.floor(ny * h)));
  const [r, g, b, a] = ctx.getImageData(px, py, 1, 1).data;
  return { r, g, b, a };
}

/**
 * Returns `true` when a pixel's RGB value is within `tolerance` of the
 * given hex colour — useful for asserting dominant colour in play functions.
 */
export function isColorClose(
  pixel: { r: number; g: number; b: number },
  hex: string,
  tolerance = 30
): boolean {
  const expected = hexToRgb(hex);
  return (
    Math.abs(pixel.r - expected.r) <= tolerance &&
    Math.abs(pixel.g - expected.g) <= tolerance &&
    Math.abs(pixel.b - expected.b) <= tolerance
  );
}

/**
 * Generates the synthetic test image as a PNG data URL.
 *
 * Contents (all positions derived from `SYNTHETIC_IMAGE_CONFIG`):
 * - Solid blue background
 * - One amber/yellow ball at the target position
 * - Subtle white 10% grid for spatial reference
 * - Dashed circle + crosshair + label at the target (the focal point)
 * - Percentage axis marks along the top and left edges
 *
 * @example
 * // Must run in browser (uses document.createElement)
 * const src = createSyntheticTestImage();
 */
export function createSyntheticTestImage(): string {
  const { width, height, backgroundColor, target } = SYNTHETIC_IMAGE_CONFIG;
  const cx = target.nx * width;
  const cy = target.ny * height;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = contextOf(canvas);

  // 1. Background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle 10% grid
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo((i / 10) * width, 0);
    ctx.lineTo((i / 10) * width, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, (i / 10) * height);
    ctx.lineTo(width, (i / 10) * height);
    ctx.stroke();
  }

  // 3. Percentage axis labels (top edge)
  ctx.font = `${Math.round(width / 70)}px monospace`;
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.textAlign = 'left';
  for (let i = 1; i < 10; i++) {
    ctx.fillText(`${i * 10}%`, (i / 10) * width + 3, 13);
  }
  // left edge (vertical)
  ctx.save();
  ctx.translate(13, (1 / 10) * height);
  for (let i = 1; i < 10; i++) {
    ctx.fillText(`${i * 10}%`, 0, ((i - 1) / 10) * height + 3);
  }
  ctx.restore();

  // 4. Target ball — amber/yellow, solid fill
  ctx.beginPath();
  ctx.arc(cx, cy, target.radiusPx, 0, Math.PI * 2);
  ctx.fillStyle = target.color;
  ctx.fill();

  // Subtle ring for crisp edge
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.stroke();

  // 5. Dashed focal-point circle at ball radius (mimics drawFocalPoint)
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, target.radiusPx + 10, 0, Math.PI * 2);
  ctx.stroke();

  // 6. Crosshair at ball centre
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  const s = 14;
  ctx.beginPath();
  ctx.moveTo(cx - s, cy);
  ctx.lineTo(cx + s, cy);
  ctx.moveTo(cx, cy - s);
  ctx.lineTo(cx, cy + s);
  ctx.stroke();

  // 7. Label with coords
  const label = `focal (${target.nx}, ${target.ny})`;
  ctx.font = `bold ${Math.round(width / 52)}px monospace`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(label, cx + 1, cy - target.radiusPx - 16 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, cx, cy - target.radiusPx - 16);

  return canvas.toDataURL('image/png');
}
