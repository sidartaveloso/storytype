import type {
  CastMember,
  UseCaseLabels,
  UseCaseViewData,
} from '../../../utils/use-case-view/use-case-view.types';
import type { ImageVariantsViewerPartialLabels } from '../../organisms/image-variants-viewer/ImageVariantsViewer.types';

/**
 * UseCaseView — the whole use case view of a system, mounted from one
 * `UseCaseViewData` (read from a JSON file, say) and the labels of its
 * language: the map panel, the priority order, the cast, and a section per
 * scenario with its use cases. It ties the pieces together: the filter, the
 * card that opens over a chip, the cast that lights up its stories, the
 * evidence trail over a story and the enlarged capture.
 */
export interface UseCaseViewType {
  models: UseCaseViewModels;
  props: UseCaseViewProps;
  emits: UseCaseViewEmits;
}

export interface UseCaseViewModels {}

export interface UseCaseViewProps {
  data: UseCaseViewData;
  labels?: Partial<UseCaseLabels>;
  /** The texts of the image viewer that enlarges the evidence. Default English. */
  imageViewerLabels?: ImageVariantsViewerPartialLabels;
  /** The id of the badge that marks a chip (~, dashed) and is counted on the map. */
  markedBadge?: string;
  /** How long the evidence trail waits before moving to a neighbour story (ms). Default 450. */
  switchDelay?: number;
  /** How long the evidence trail stays after the mouse leaves (ms). Default 220. */
  trailHideDelay?: number;
  /** How long the card of a chip stays after the mouse leaves (ms). Default 180. */
  cardHideDelay?: number;
}

export type UseCaseViewEmits = Record<string, never>;

export interface UseCaseViewSlots {
  /** Before the priority order (a mascot that suggests the next block, for instance). */
  'priority-before'?: () => unknown;
  /** The declared look of a character, inside its card. */
  appearance?: (props: { member: CastMember }) => unknown;
}
