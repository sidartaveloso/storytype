import type { SoundCredit } from '@storytype/sounds';

/*
 * One earshot catalogue that grows with earshot. A sound comes in by its
 * earshot id; when a later version renders an id that is already here
 * differently, the new take comes in under the id and its version
 * (`swipe/paper@1.1.0`), and the one maps use stays. Nothing already here
 * leaves. Pure.
 */

/** A sound as earshot offers it, before it is kept: from the site, or a source kept here. */
export interface IncomingSound {
  readonly id: string;
  readonly group: string;
  readonly says: string;
  readonly lengthS: number;
  readonly flags: number;
  /** The earshot version that rendered it. */
  readonly version: string;
  /** SHA-256 of the file as earshot published it. */
  readonly sourceSha256: string;
  /** The recordings it is made from (Leon Lin's credit is added by the catalogue). */
  readonly credits: readonly SoundCredit[];
}

/** A sound of the catalogue: what it came in as, its key, its file and the gain it was given. */
export interface CatalogueSound extends IncomingSound {
  /** Its key in a pack: the earshot id, or the id and the version for a later take. */
  readonly key: string;
  readonly file: string;
  /** SHA-256 of the file shipped. */
  readonly sha256: string;
  readonly gainDb: number;
}

export interface MergePlan {
  /** Sounds already here, their audio as it is (their words and credits brought up to date). */
  readonly kept: readonly CatalogueSound[];
  /** Sounds to encode, with the key and the file each gets. */
  readonly added: readonly (IncomingSound & { readonly key: string; readonly file: string })[];
  /** Ids whose later take came in beside the one already here. */
  readonly changed: readonly string[];
}

/** The file of a key: `swipe/paper` is `swipe-paper.mp3`, `swipe/paper@1.1.0` is `swipe-paper@1.1.0.mp3`. */
export const fileOfKey = (key: string): string => `${key.replace('/', '-')}.mp3`;

/** What to keep, what to add and what changed, for the sounds offered now. */
export function mergeCatalogue(
  existing: readonly CatalogueSound[],
  incoming: readonly IncomingSound[]
): MergePlan {
  const byKey = new Map(existing.map(sound => [sound.key, sound]));
  const refreshed = new Map<string, CatalogueSound>();
  const added: (IncomingSound & { key: string; file: string })[] = [];
  const changed: string[] = [];
  for (const sound of incoming) {
    const plain = byKey.get(sound.id);
    if (plain === undefined) {
      added.push({ ...sound, key: sound.id, file: fileOfKey(sound.id) });
      continue;
    }
    if (plain.sourceSha256 === sound.sourceSha256) {
      refreshed.set(plain.key, { ...plain, ...sound, key: plain.key });
      continue;
    }
    const key = `${sound.id}@${sound.version}`;
    const versioned = byKey.get(key);
    if (versioned?.sourceSha256 === sound.sourceSha256) {
      refreshed.set(key, { ...versioned, ...sound, key });
    } else {
      added.push({ ...sound, key, file: fileOfKey(key) });
      changed.push(sound.id);
    }
  }
  const kept = existing.map(sound => refreshed.get(sound.key) ?? sound);
  return { kept, added, changed };
}
