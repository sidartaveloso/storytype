import type { StationState } from '../../../utils/use-case-view/use-case-view.types';

/**
 * StationMarker — the point of a station on the rail of a use case: the
 * number of the station, ✓ when every story has passed it, ◐ when some have,
 * dashed when nobody has arrived, filled when a story is stopped there.
 */
export interface StationMarkerType {
  models: StationMarkerModels;
  props: StationMarkerProps;
  emits: StationMarkerEmits;
}

export interface StationMarkerModels {}

export interface StationMarkerProps {
  /** The station, from zero. */
  index: number;
  state: StationState;
  /** The text on hover (`Specified: 2 stories stopped`). */
  hint?: string;
}

export type StationMarkerEmits = Record<string, never>;
