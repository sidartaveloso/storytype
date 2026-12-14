import type {
  ThumbnailStripEmits,
  ThumbnailStripItem,
  ThumbnailStripModels,
  ThumbnailStripProps,
  ThumbnailStripType,
} from './ThumbnailStrip.types';

/** A strip of variations: other framings of one same picture. */
export const VARIATION_ITEMS_MOCK: ThumbnailStripItem[] = [
  { id: 'original', label: 'Original' },
  { id: 'context', label: 'Context' },
  { id: 'detail', label: 'Detail' },
  { id: 'contrast', label: 'High contrast' },
];

/** A strip of images: distinct pictures of one same subject. */
export const IMAGE_ITEMS_MOCK: ThumbnailStripItem[] = [
  { id: 'photo-1', label: 'Front', alt: 'Photo 1 of 4' },
  { id: 'photo-2', label: 'Side', alt: 'Photo 2 of 4' },
  { id: 'photo-3', label: 'Top', alt: 'Photo 3 of 4' },
  { id: 'photo-4', label: 'Back', alt: 'Photo 4 of 4' },
];

/**
 * A sample picture for one thumbnail, drawn as an SVG data URL: a sky, a sun
 * and two hills, in a hue taken from the position.
 */
export function sampleThumbnail(position: number, width = 272, height = 152): string {
  const hue = (200 + position * 47) % 360;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="hsl(${hue}, 45%, 22%)"/>`,
    `<circle cx="${Math.round(width * (0.2 + ((position * 0.19) % 0.6)))}" cy="${Math.round(height * 0.3)}" r="${Math.round(height * 0.13)}" fill="hsl(${(hue + 180) % 360}, 80%, 82%)"/>`,
    `<path d="M0 ${height * 0.75} Q ${width * 0.25} ${height * 0.45} ${width * 0.5} ${height * 0.7} T ${width} ${height * 0.6} V ${height} H 0 Z" fill="hsl(${hue}, 40%, 36%)"/>`,
    `<path d="M0 ${height * 0.88} Q ${width * 0.3} ${height * 0.7} ${width * 0.6} ${height * 0.86} T ${width} ${height * 0.8} V ${height} H 0 Z" fill="hsl(${hue}, 45%, 14%)"/>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** One sample picture per item, by its id. */
export function sampleThumbnails(items: readonly ThumbnailStripItem[]): Record<string, string> {
  return Object.fromEntries(items.map((item, i) => [item.id, sampleThumbnail(i)]));
}

/** The strip of images, on the second one. */
export const thumbnailStripImagesMock: ThumbnailStripProps = {
  items: IMAGE_ITEMS_MOCK,
  modelValue: 1,
  label: 'Images',
};

/** The strip of variations: a label under each thumbnail, no counter. */
export const thumbnailStripVariationsMock: ThumbnailStripProps = {
  items: VARIATION_ITEMS_MOCK,
  modelValue: 2,
  label: 'Variations of this image',
  showLabels: true,
  counter: false,
};

export const generateMockData = (): ThumbnailStripType => {
  const props: ThumbnailStripProps = { ...thumbnailStripImagesMock };
  const models: ThumbnailStripModels = { modelValue: props.modelValue };
  const emits: ThumbnailStripEmits = {} as ThumbnailStripEmits;

  return { props, models, emits } satisfies ThumbnailStripType as ThumbnailStripType;
};
