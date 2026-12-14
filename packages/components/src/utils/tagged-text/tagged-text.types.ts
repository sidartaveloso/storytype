/** A stretch of a text, in characters: from `start` up to, and not including, `end`. */
export interface TextSpan {
  readonly start: number;
  readonly end: number;
}

/**
 * Where a tag stands. `marked`: someone decided it. `suggested`: the screen
 * proposes it, and the person still has to accept or dismiss it.
 */
export type TagStatus = 'marked' | 'suggested';

/**
 * A tagged stretch of a text: where it is, what kind of thing it is (`type`,
 * a name the project owns) and how it is read aloud (`label`).
 */
export interface TaggedRange extends TextSpan {
  readonly id: string;
  readonly type: string;
  /** What the stretch is, for whoever hovers it or hears it. */
  readonly label?: string;
  /** Default `marked`. */
  readonly status?: TagStatus;
}

/** One change to a text: `removed` characters leave at `start`, `inserted` enters there. */
export interface TextEdit {
  readonly start: number;
  readonly removed: number;
  readonly inserted: string;
}

/** A named point of the text the screen needs to find again (the cursor, where a box opens). */
export interface TextAnchor {
  readonly name: string;
  readonly position: number;
}

/**
 * A piece of the text between two cuts. `covering` lists the spans that take
 * the whole piece; `anchors`, the anchors that sit right before it.
 */
export interface TextSegment<S extends TextSpan = TextSpan> {
  readonly start: number;
  readonly text: string;
  readonly covering: readonly S[];
  readonly anchors: readonly string[];
}

export interface SegmentTextRequest<S extends TextSpan = TextSpan> {
  readonly text: string;
  readonly spans: readonly S[];
  readonly anchors?: readonly TextAnchor[];
}

export interface MoveSpanOptions {
  /**
   * What is typed right at the start or at the end of the span enters it.
   * Default `false`: it stays outside, as with a tag that is already decided.
   */
  readonly inclusiveEdges?: boolean;
}

/** A span after an edit, and whether the text inside it changed. */
export type MovedSpan<S extends TextSpan> = S & { readonly touched: boolean };

/** A text and its spans after an edit. */
export interface EditedText<S extends TextSpan> {
  readonly text: string;
  /** Every span that survived, already at its new place, in the order given. */
  readonly spans: readonly S[];
  /** The surviving spans whose text changed, at their new place. */
  readonly touched: readonly S[];
  /** The spans the edit cut through or emptied, as they were. */
  readonly removed: readonly S[];
}

/** A section of the text, shown as a chip in the gutter where it starts. */
export interface TextSection {
  /** Where the section starts, in characters. */
  readonly position: number;
  /** The short text of the chip: "1", "§2", "A". */
  readonly chip: string;
  /** What the section is, in full: the accessible name and the hover text of the chip. */
  readonly description: string;
  /** Where the cursor goes when the chip is used. Default: `position`. */
  readonly target?: number;
}

/** What the gutter shows beside one paragraph: its number or, where a section starts, its chip. */
export interface GutterMark {
  /** Where the paragraph starts, in characters. */
  readonly position: number;
  /** The number of the paragraph, counting only the written ones. */
  readonly number: number;
  /** The section that starts in this paragraph; its chip takes the place of the number. */
  readonly section?: TextSection;
}
