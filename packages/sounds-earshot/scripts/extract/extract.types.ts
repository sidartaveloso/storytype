import type { SoundCredit } from '@storytype/sounds';

/** A sound as earshot's site catalogue lists it. */
export interface SiteSound {
  readonly id: string;
  /** Index into the catalogue's groups. */
  readonly group: number;
  readonly says: string;
  readonly lengthS: number;
  /** 1 loop, 2 learned from recordings, 4 cut. */
  readonly flags: number;
}

/** earshot's site catalogue (`data/sounds.json`), read. */
export interface SiteCatalogue {
  readonly version: string;
  readonly groups: readonly string[];
  readonly sounds: readonly SiteSound[];
}

/** Which earshot credits file a recording comes from: they differ in how they name what it is for. */
export type CreditsKind = 'designs' | 'textures' | 'notes';

/** One recording of earshot's credits files, and what earshot made from it. */
export interface Recording {
  readonly credit: SoundCredit;
  /** The sound ids it is listed for (designs and textures). */
  readonly designs: readonly string[];
  /** The instrument it is a note of (notes). */
  readonly instrument?: string;
  /** Its licence, as the credits file states it. */
  readonly license: string;
}

/** What a sound's design names, in earshot's code: the learned designs and the instrument voices. */
export interface DesignReferences {
  readonly designs: ReadonlySet<string>;
  readonly voices: ReadonlySet<string>;
}
