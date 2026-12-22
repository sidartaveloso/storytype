import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type { CastMapData, CastMember } from '../../../utils/use-case-view/use-case-view.types';

/**
 * CastMap — the cast tied together through the system: each line reads who
 * talks to whom, in order, with what one does to the next written over the
 * arrow. A character is a button with the avatar, the part and how many
 * stories they have; picking one lights up their stories. The system is a
 * stop like the others, but not a button.
 */
export interface CastMapType {
  models: CastMapModels;
  props: CastMapProps;
  emits: CastMapEmits;
}

export interface CastMapModels {}

export interface CastMapProps {
  map: CastMapData;
  /** The characters the lines cite, by id. One the map cites and this lacks is left out. */
  members: readonly CastMember[];
  /** How many stories each character has, by id. */
  counts?: Readonly<Record<string, number>>;
  /** The id of the picked character, or `null`. */
  selected?: string | null;
  labels?: Partial<UseCaseReaderLabels>;
}

/** `select`: the person picked a character (or let go of the picked one); its id. */
export type CastMapEmits = (e: 'select', memberId: string) => void;
