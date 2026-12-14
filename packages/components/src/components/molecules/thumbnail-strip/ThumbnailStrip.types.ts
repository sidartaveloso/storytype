/**
 * ThumbnailStrip — a strip of thumbnails with a single selection: the chrome,
 * not the content.
 *
 * Whoever uses it draws each thumbnail, through the `thumbnail` slot: the same
 * molecule serves a strip of images (each item is a picture) and a strip of
 * variations (each item is another framing of the same picture). What the
 * molecule owns is the label, the counter, the arrows, the scrolling and the
 * `tablist` semantics.
 */
export interface ThumbnailStripType {
  models: ThumbnailStripModels;
  props: ThumbnailStripProps;
  emits: ThumbnailStripEmits;
}

export interface ThumbnailStripModels {
  /** `v-model`: the selected index. */
  modelValue?: number;
}

export interface ThumbnailStripItem {
  /** Stable key: the `:key`, and the anchor of the selection when the list changes. */
  id: string;
  /** Label under the thumbnail (opt-in through `showLabels`). */
  label?: string;
  /** Accessible description of the tab; without it, falls back to `label`. */
  alt?: string;
}

export const THUMBNAIL_STRIP_APPEARANCES = ['flat', 'overlay'] as const;

export type ThumbnailStripAppearance = (typeof THUMBNAIL_STRIP_APPEARANCES)[number];

export const THUMBNAIL_STRIP_ORIENTATIONS = ['horizontal', 'vertical'] as const;

export type ThumbnailStripOrientation = (typeof THUMBNAIL_STRIP_ORIENTATIONS)[number];

/** A 16:9 thumbnail by default; adjustable through props. */
export const THUMBNAIL_WIDTH = 136;
export const THUMBNAIL_HEIGHT = 76;

export interface ThumbnailStripProps {
  items: ThumbnailStripItem[];

  /** The selected index: the pair of the `v-model`. Default `0`. */
  modelValue?: number;

  /** Label of the strip, in upper case (for instance "IMAGES"). Opt-in. */
  label?: string;

  /** Accessible description of the `tablist`; without it, falls back to `label`. */
  ariaLabel?: string;

  /** The "2 / 4" counter. Always hidden with a single item. Default `true`. */
  counter?: boolean;

  /** Formats the counter (1-based): translation stays outside the component. */
  formatCounter?: (index: number, total: number) => string;

  /** Label under each thumbnail. Default `false`. */
  showLabels?: boolean;

  /** The arrows wrap around at the ends; `false` disables them there. Default `true`. */
  circular?: boolean;

  /** Default `flat`. */
  appearance?: ThumbnailStripAppearance;

  /** Default `horizontal`. */
  orientation?: ThumbnailStripOrientation;

  /** In pixels. Default `THUMBNAIL_WIDTH`. */
  thumbnailWidth?: number;
  /** In pixels. Default `THUMBNAIL_HEIGHT`. */
  thumbnailHeight?: number;

  /** Accessible name of the previous arrow. Default `Previous`. */
  previousText?: string;
  /** Accessible name of the next arrow. Default `Next`. */
  nextText?: string;

  /**
   * Dragging a thumbnail over another, or Alt + arrow on the focused tab, asks
   * for the change of position (`reorder`). The molecule does not reorder on
   * its own: the list belongs to whoever uses it. Default `false`.
   */
  reorderable?: boolean;

  /** Accessible description of how to reorder, tied to each tab. */
  reorderHint?: string;
}

export interface ThumbnailStripEmits {
  /** `update:modelValue`: another thumbnail was selected; its index. */
  (e: 'update:modelValue', index: number): void;
  /** `reorder`: the item at `from` should take the position `to`. */
  (e: 'reorder', from: number, to: number): void;
}

export interface ThumbnailStripSlots {
  /** Draws one thumbnail. */
  thumbnail?: (props: { item: ThumbnailStripItem; index: number; selected: boolean }) => unknown;
}

/**
 * The `DataTransfer` type of a drag between thumbnails. Its own, so that
 * whatever is around (an area that accepts a dropped file) knows it is not a
 * file.
 */
export const THUMBNAIL_DRAG_TYPE = 'application/x-thumbnail-strip-index';
