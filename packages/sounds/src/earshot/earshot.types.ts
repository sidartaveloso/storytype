/** An earshot sound id, as earshot names it: `family/name`. */
export type EarshotId = `${string}/${string}`;

/** A clip of the catalogue: its earshot id and its file in `files/earshot`. */
export interface EarshotSound {
  readonly id: EarshotId;
  readonly file: string;
  /** Cut shorter than earshot's own length, in seconds (with a fade). */
  readonly maxDurationS?: number;
}
