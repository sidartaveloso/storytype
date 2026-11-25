import type { EarshotId } from '../../src/earshot/earshot.types';

/** A sound as earshot's site catalogue lists it: where it sits in its family's sprite. */
export interface SiteCatalogueSound {
  readonly id: string;
  readonly sprite: {
    readonly file: string;
    readonly offset_s: number;
    readonly length_s: number;
  };
}

/** earshot's site catalogue (`data/sounds.json`). */
export interface SiteCatalogue {
  readonly earshot: string;
  readonly bank: string;
  readonly sounds: readonly SiteCatalogueSound[];
}

/** One clip to cut: from which sprite, where, how long, and the fade when cut short. */
export interface ExtractionStep {
  readonly id: EarshotId;
  readonly sprite: string;
  readonly file: string;
  readonly startS: number;
  readonly durationS: number;
  readonly fadeS: number;
}
