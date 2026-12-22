import type { MapLayoutOptions } from '../../../utils/use-case-view/use-case-view';
import type {
  UseCaseFilter,
  UseCaseLabels,
  UseCaseViewData,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * MapPanel — the first panel of the use case view: where the stories are.
 * The map of the line, its key, the filter pills and the guide to what each
 * station means. With `branching`, the branches by surface under the map.
 * Clicking a station on the map, a surface of a branch, or pressing a pill, filters
 * the view; clicking the same again lets it go.
 */
export interface MapPanelType {
  models: MapPanelModels;
  props: MapPanelProps;
  emits: MapPanelEmits;
}

export interface MapPanelModels {
  /** The filter on (`v-model:filter`); `null` shows everything. */
  filter?: UseCaseFilter;
}

export interface MapPanelProps {
  data: UseCaseViewData;
  /**
   * The id of the badge that marks a chip (~): the key shows its sample and
   * each station of the map notes how many of its stories carry it. Left
   * out, nothing is marked.
   */
  markedBadge?: string;
  /** Hide the filter pills until the keyboard reaches them. Default `true`. */
  discreet?: boolean;
  /** The layout of the map (width, height, widest gap). */
  mapOptions?: MapLayoutOptions;
  labels?: Partial<UseCaseLabels>;
}

/**
 * `update:filter`: the filter changed (`null` when cleared).
 * `filtered`: a filter was just set (not cleared): the page may scroll to the
 * first scenario left in sight.
 */
export interface MapPanelEmits {
  (e: 'update:filter', filter: UseCaseFilter): void;
  (e: 'filtered', filter: NonNullable<UseCaseFilter>): void;
}
