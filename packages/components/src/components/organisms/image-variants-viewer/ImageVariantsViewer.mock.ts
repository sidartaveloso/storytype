import { SUBJECT_FOCAL_POINT, sampleScene } from '../../atoms/focal-image/FocalImage.mock';
import type {
  ImageVariant,
  ImageVariantsViewerEmits,
  ImageVariantsViewerModels,
  ImageVariantsViewerPartialLabels,
  ImageVariantsViewerProps,
  ImageVariantsViewerType,
  ViewerImage,
} from './ImageVariantsViewer.types';

/** The landscape with one clear subject, as a `data:` URI: the picture of the single-image samples. */
export const SAMPLE_SRC = sampleScene();

export const generateMockData = (): ImageVariantsViewerType => {
  const props: ImageVariantsViewerProps = {
    images: [
      {
        id: 'scene-001',
        src: SAMPLE_SRC,
        focalPoint: { ...SUBJECT_FOCAL_POINT },
      },
    ],
  };

  const models: ImageVariantsViewerModels = {};
  const emits: ImageVariantsViewerEmits = {} as ImageVariantsViewerEmits;

  return { props, models, emits } satisfies ImageVariantsViewerType as ImageVariantsViewerType;
};

// ---------------------------------------------------------------------------
// Sample pictures — drawn here, as `data:` URIs
// ---------------------------------------------------------------------------

interface SyntheticScene {
  width: number;
  height: number;
  sky: [top: string, horizon: string];
  ground: string;
  path: string;
}

/**
 * A made-up picture embedded as a data URI: it loads with no network, so the
 * collection does not depend on an outside service being up to leave the
 * skeleton. A sky, a ground and a path that runs to the horizon.
 */
function syntheticScene({ width, height, sky, ground, path }: SyntheticScene): string {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 1200 800">`,
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">`,
    `<stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/>`,
    `</linearGradient></defs>`,
    `<rect width="1200" height="480" fill="url(#sky)"/>`,
    `<rect y="480" width="1200" height="320" fill="${ground}"/>`,
    `<polygon points="520,480 680,480 1120,800 80,800" fill="${path}"/>`,
    `<path d="M600 500V800" stroke="#f4efd8" stroke-width="12" stroke-dasharray="44 40"/>`,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const VALLEY_AT_NOON = {
  sky: ['#6fa8dc', '#dcebf7'],
  ground: '#7d8f69',
  path: '#4b4f56',
} satisfies Partial<SyntheticScene>;

const PLAIN_AT_DUSK = {
  sky: ['#3b3f6b', '#f2a65a'],
  ground: '#8a7f72',
  path: '#3a3c42',
} satisfies Partial<SyntheticScene>;

/**
 * A close view of one subject, with no focal point declared: a striped
 * balloon that fills the frame.
 */
function closeUpScene(): string {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">',
    '<rect width="900" height="600" fill="#bcd9f2"/>',
    '<ellipse cx="450" cy="250" rx="230" ry="230" fill="#e2503f"/>',
    '<path d="M372 26 Q290 250 372 474 L528 474 Q610 250 528 26 Z" fill="#fbbf24"/>',
    '<path d="M308 430 L400 540 M592 430 L500 540" stroke="#5b4636" stroke-width="10"/>',
    '<rect x="392" y="536" width="116" height="60" rx="10" fill="#8a5a33"/>',
    '</svg>',
  ].join('');

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * A collection of pictures of one SCENE — the first is the landscape with the
 * subject and its focal point; the second a close view with no focal point;
 * the others are synthetic scenes that exist to exercise the strip, the swap
 * and the optimised thumbnail.
 */
export const SCENE_COLLECTION_MOCK: ViewerImage[] = [
  {
    id: 'scene-001',
    src: SAMPLE_SRC,
    focalPoint: { ...SUBJECT_FOCAL_POINT },
    label: 'Balloon 07',
    caption: 'Approach',
  },
  {
    id: 'scene-close-up',
    src: closeUpScene(),
    caption: 'Close view',
  },
  {
    id: 'valley-at-noon',
    src: syntheticScene({ ...VALLEY_AT_NOON, width: 1200, height: 800 }),
    caption: 'Valley at noon',
  },
  {
    id: 'plain-at-dusk',
    src: syntheticScene({ ...PLAIN_AT_DUSK, width: 1200, height: 800 }),
    thumbnail: syntheticScene({ ...PLAIN_AT_DUSK, width: 240, height: 160 }),
    caption: 'Plain at dusk',
  },
];

interface PortraitScene {
  /** Hue of the background, to tell one picture from the other. */
  hue: number;
  /** Where the subject sits, 0–1 of the picture. */
  x: number;
  y: number;
  /** How much the kite leans, in degrees — the "angle" of each picture. */
  lean: number;
}

const PORTRAIT = { width: 1024, height: 1536 } as const;

/**
 * A portrait picture (1024×1536) of one subject — a kite — drawn where the
 * focal point says it is, so a variant framed on the focus visibly follows it
 * from one picture to the next.
 */
function portraitScene({ hue, x, y, lean }: PortraitScene): string {
  const { width, height } = PORTRAIT;
  const cx = Math.round(x * width);
  const cy = Math.round(y * height);
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="hsl(${hue} 55% 80%)"/>`,
    `<rect y="1180" width="${width}" height="356" fill="hsl(${(hue + 250) % 360} 30% 42%)"/>`,
    `<ellipse cx="240" cy="1060" rx="300" ry="70" fill="#ffffff" opacity=".7"/>`,
    `<path d="M${cx} ${cy + 180} Q${cx + 90} ${cy + 520} ${cx - 40} ${cy + 900}" fill="none" stroke="#5b4636" stroke-width="6"/>`,
    `<g transform="rotate(${lean} ${cx} ${cy})">`,
    `<polygon points="${cx},${cy - 200} ${cx + 150},${cy} ${cx},${cy + 200} ${cx - 150},${cy}" fill="#e2503f"/>`,
    `<polygon points="${cx},${cy - 200} ${cx + 150},${cy} ${cx},${cy}" fill="#fbbf24"/>`,
    `<path d="M${cx} ${cy - 200}V${cy + 200}M${cx - 150} ${cy}H${cx + 150}" stroke="#5b4636" stroke-width="6"/>`,
    `</g>`,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const PORTRAIT_ANGLES = [
  { id: 'front', caption: 'Front', hue: 205, x: 0.51, y: 0.31, lean: 0 },
  {
    id: 'three-quarter-left',
    caption: 'Three-quarter left',
    hue: 190,
    x: 0.46,
    y: 0.325,
    lean: -14,
  },
  { id: 'left-side', caption: 'Left side', hue: 175, x: 0.41, y: 0.31, lean: -28 },
  { id: 'right-side', caption: 'Right side', hue: 220, x: 0.6, y: 0.325, lean: 28 },
] as const;

/**
 * The SAME subject from four angles, in portrait pictures. The `focalPoint`
 * of each picture is where the subject is — a variant framed on the focus
 * follows the angle (the radius as a fraction of the shorter side).
 */
export const PORTRAIT_COLLECTION_MOCK: ViewerImage[] = PORTRAIT_ANGLES.map(
  ({ id, caption, hue, x, y, lean }) => ({
    id,
    src: portraitScene({ hue, x, y, lean }),
    caption,
    focalPoint: { x, y, radius: 0.24 },
  })
);

/**
 * Another vocabulary for the `labels` prop: what changes between a viewer of
 * scenes and a viewer of photos of one subject is only the texts — the domain
 * stays out of the component.
 */
export const PHOTO_LABELS_MOCK: ImageVariantsViewerPartialLabels = {
  imagesStrip: 'Photos',
  variantsStrip: 'Variants of this photo',
  imagePrefix: 'Photo',
  previousImage: 'Previous photo',
  nextImage: 'Next photo',
  imagePreserved: 'Original photo preserved',
  imageAlt: 'Photo of the subject',
  variants: {
    context: 'Subject in context',
    detail: 'Close crop',
    contrast: 'High contrast',
  },
  filters: { original: 'Untreated' },
};

/** Two variants declared by whoever uses the component: the whole picture and the subject. */
export const TWO_VARIANTS_MOCK: readonly ImageVariant[] = [
  { id: 'whole', label: 'Whole picture', framing: 'whole' },
  { id: 'subject', label: 'Subject', framing: 'focus', padding: 0.1 },
];

/** Six variants: every framing and every filter, to see the strip and the gallery beyond four. */
export const SIX_VARIANTS_MOCK: readonly ImageVariant[] = [
  { id: 'whole', label: 'Whole picture', framing: 'whole' },
  { id: 'wide', label: 'Wide', framing: 'focus', padding: 0.3 },
  { id: 'medium', label: 'Medium', framing: 'focus', padding: 0.1 },
  { id: 'tight', label: 'Tight', framing: 'focus' },
  { id: 'tight-grayscale', label: 'Tight, grayscale', framing: 'focus', filter: 'grayscale' },
  { id: 'whole-sharpen', label: 'Whole, sharpened', framing: 'whole', filter: 'sharpen' },
];
