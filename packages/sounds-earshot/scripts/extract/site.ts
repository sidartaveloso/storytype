import type { SiteCatalogue, SiteSound } from './extract.types';
import { fileOfKey } from './merge.ts';

/*
 * earshot's site: where the catalogue and the sounds are published. The site
 * keeps the latest version only; each version's files are kept here.
 */

export const SITE_URL = 'https://leonxlnx.github.io/earshot-site/';
export const CATALOGUE_PATH = 'data/sounds.json';

/** Where the site serves a sound: `sounds/swipe/paper.mp3`. */
export const soundPath = (id: string): string => `sounds/${id}.mp3`;

const column = (fields: readonly string[], name: string): number => {
  const index = fields.findIndex(field => field === name || field.startsWith(`${name}:`));
  if (index < 0) throw new Error(`the catalogue has no "${name}" column`);
  return index;
};

interface RawCatalogue {
  readonly earshot: string;
  readonly fields: readonly string[];
  readonly groups: readonly { readonly title: string }[];
  readonly sounds: readonly (readonly unknown[])[];
  readonly count?: number;
  readonly pending?: readonly unknown[];
  readonly failed?: readonly unknown[];
}

/**
 * Reads the site's catalogue (the format of earshot 1.0.0: one row per sound,
 * its columns named in `fields`). Refuses a catalogue that is still being
 * rendered, has failures, or lists two sounds under one file name.
 */
export function parseSiteCatalogue(raw: unknown): SiteCatalogue {
  const catalogue = raw as RawCatalogue;
  if (!Array.isArray(catalogue.fields) || !Array.isArray(catalogue.sounds)) {
    throw new Error('not an earshot catalogue with fields and sounds');
  }
  if ((catalogue.pending?.length ?? 0) > 0 || (catalogue.failed?.length ?? 0) > 0) {
    throw new Error(`earshot ${catalogue.earshot}: the catalogue has pending or failed sounds`);
  }
  if (catalogue.count !== undefined && catalogue.count !== catalogue.sounds.length) {
    throw new Error(
      `earshot ${catalogue.earshot}: ${catalogue.count} sounds announced, ${catalogue.sounds.length} listed`
    );
  }
  const at = {
    id: column(catalogue.fields, 'id'),
    group: column(catalogue.fields, 'group'),
    says: column(catalogue.fields, 'says'),
    length: column(catalogue.fields, 'length s'),
    flags: column(catalogue.fields, 'flags'),
  };
  const sounds: SiteSound[] = catalogue.sounds.map(row => ({
    id: String(row[at.id]),
    group: Number(row[at.group]),
    says: String(row[at.says]),
    lengthS: Number(row[at.length]),
    flags: Number(row[at.flags]),
  }));
  const files = new Map<string, string>();
  for (const sound of sounds) {
    if (!/^[a-z0-9_.]+\/[a-z0-9_.]+$/.test(sound.id)) {
      throw new Error(`earshot ${catalogue.earshot}: an unexpected id, ${sound.id}`);
    }
    const file = fileOfKey(sound.id);
    const other = files.get(file);
    if (other !== undefined) throw new Error(`${other} and ${sound.id} share the file ${file}`);
    files.set(file, sound.id);
  }
  return {
    version: catalogue.earshot,
    groups: catalogue.groups.map(group => group.title),
    sounds,
  };
}
