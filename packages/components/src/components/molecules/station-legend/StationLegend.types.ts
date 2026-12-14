import type { UseCaseLabels } from '../../../utils/use-case-view/use-case-view.types';

/**
 * StationLegend — the key of the map and the rails: a filled dot for a
 * station with a story stopped at it, a green one for a station already
 * passed, a dashed one for a station nobody reached, and the look of a chip
 * with part already at the next station (›) and of a marked chip (~).
 */
export interface StationLegendType {
  models: StationLegendModels;
  props: StationLegendProps;
  emits: StationLegendEmits;
}

export interface StationLegendModels {}

export interface StationLegendProps {
  labels?: Partial<UseCaseLabels>;
  /** Show the sample chip with part ahead (`07›`). Default `true`. */
  showAhead?: boolean;
  /** Show the sample marked chip (`07~`). Default `true`. */
  showMarked?: boolean;
  /** The text on the sample chips. Default `07`. */
  sample?: string;
}

export type StationLegendEmits = Record<string, never>;
