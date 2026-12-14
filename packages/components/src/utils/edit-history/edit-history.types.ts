/**
 * The undo and the redo of an editing screen. Each state is whatever the
 * project wants back when it undoes: the text, the tags, the cursor. A step
 * stays until it leaves by the limit; there is no time limit to undo.
 */
export interface EditHistory<T> {
  readonly past: readonly T[];
  readonly present: T;
  readonly future: readonly T[];
  /** The group of the last record: typing on, in the same group, is one step. */
  readonly group: string | null;
}

export interface RecordOptions {
  /** Records in a row with the same group become a single undo step. */
  readonly group?: string;
  /** How many steps the history keeps. Default `DEFAULT_HISTORY_LIMIT`. */
  readonly limit?: number;
}
