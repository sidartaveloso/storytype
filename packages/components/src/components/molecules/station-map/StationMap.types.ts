import type {
  UseCaseLabels,
  UseCaseStation,
  UseCaseStory,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StationMap — the map of the whole production line: a road that runs the
 * first half of the stations left to right, turns back and runs the rest
 * right to left. Each station is a circle with how many stories are stopped
 * there, filled when there is one, green when every story has passed it,
 * dashed when nobody has arrived. A station is a button: clicking it (or
 * Enter/Space) asks to see only the use cases with a story there. The
 * drawing is a named group (`labels.mapTitle`), described by the count of
 * every station (`labels.mapStation`).
 */
export interface StationMapType {
  models: StationMapModels;
  props: StationMapProps;
  emits: StationMapEmits;
}

export interface StationMapModels {}

export interface StationMapProps {
  /** The stations of the line, in order. */
  stations: readonly UseCaseStation[];
  /** Every story of the view; the ones out of the line are not counted. */
  stories: readonly UseCaseStory[];
  /** The station chosen (outlined), from zero. */
  selected?: number | null;
  /** A note under a station, by its index (`2 with a simulated outside service`). */
  notes?: Readonly<Record<number, string>>;
  /** The width of the drawing. Default 1180. */
  width?: number;
  /** The height of the drawing. Default 400. */
  height?: number;
  /** The widest gap between two stations of a row. Default 290. */
  maxGap?: number;
  labels?: Partial<UseCaseLabels>;
}

/** `select`: a station was clicked or activated with Enter/Space (its index, from zero). */
export type StationMapEmits = (e: 'select', index: number) => void;
