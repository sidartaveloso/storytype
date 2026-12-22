import type { FacetEntry } from '../../../utils/use-case-reader/use-case-reader.types';

/**
 * FacetList — a group of things the stories are picked by (who acts, the
 * cast, the technologies, the tasks): a heading and one button per entry,
 * with how many stories it picks. One entry is picked at a time; picking it
 * again lets go. An entry that picks nothing is drawn dashed.
 */
export interface FacetListType {
  models: FacetListModels;
  props: FacetListProps;
  emits: FacetListEmits;
}

export interface FacetListModels {}

export const FACET_LIST_LAYOUTS = ['rows', 'chips'] as const;

/** `rows`: one entry per line, with its picture and detail. `chips`: short pills side by side. */
export type FacetListLayout = (typeof FACET_LIST_LAYOUTS)[number];

export interface FacetListProps {
  heading: string;
  entries: readonly FacetEntry[];
  /** The id of the picked entry, or `null`. */
  selected?: string | null;
  /** Default `rows`. */
  layout?: FacetListLayout;
  /** How the count reads for assistive technology. Default the number alone. */
  countLabel?: (count: number) => string;
}

/** `select`: the person picked an entry (or let go of the picked one); its id. */
export type FacetListEmits = (e: 'select', id: string) => void;

export interface FacetListSlots {
  /** Before the entries (a button that opens a map, for instance). */
  before?: () => unknown;
  /** After the entries (a note). */
  after?: () => unknown;
}
