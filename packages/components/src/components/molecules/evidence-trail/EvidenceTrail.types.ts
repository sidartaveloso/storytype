import type {
  StoryEvidence,
  UseCaseLabels,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * EvidenceTrail — the trail of a story over the rail of its use case: one
 * capture per station, aligned with the station markers, so what the story
 * guarantees can be read station by station at the same moment. With little
 * room between the stations it becomes a grid of fixed-size captures.
 *
 * It is placed `fixed`, right above the story row (or below, when there is
 * no room), from the rectangles it receives: the consumer measures the page.
 */
export interface EvidenceTrailType {
  models: EvidenceTrailModels;
  props: EvidenceTrailProps;
  emits: EvidenceTrailEmits;
}

export interface EvidenceTrailModels {}

/** A rectangle of the viewport, as `getBoundingClientRect()` returns it. */
export type ViewportRect = Pick<DOMRect, 'left' | 'top' | 'width' | 'bottom'>;

export interface EvidenceTrailProps {
  /** The id of the story. */
  storyId: string;
  /** The captures of the story; a station with none shows an empty box. */
  evidences: readonly StoryEvidence[];
  /** How many stations the line has. */
  stationCount: number;
  /** The moment every capture shows. */
  moment?: string;
  /** The horizontal centre of each station marker, in the viewport. */
  centers: readonly number[];
  /** The rectangle of the use case card. */
  container: ViewportRect;
  /** The rectangle of the story row. */
  row: ViewportRect;
  /** Shown or hidden. */
  visible: boolean;
  /** The texts of the trail. Default English. */
  labels?: Partial<UseCaseLabels>;
  /** Below this room between two stations (minus 10px) the trail is a grid. Default 110. */
  compactThreshold?: number;
  /** The width of a capture in the grid. Default 128. */
  compactWidth?: number;
  /** The widest a capture gets when aligned with the stations. Default 220. */
  maxWidth?: number;
  /** Where to teleport the trail. Default `body`; `null` renders it in place. */
  teleportTo?: string | null;
}

/**
 * `open`: a capture was clicked; the station, from one.
 * `enter` / `leave`: the pointer came to the trail or left it, so the
 * consumer keeps it open or hides it after its delay.
 */
export interface EvidenceTrailEmits {
  (e: 'open', station: number): void;
  (e: 'enter'): void;
  (e: 'leave'): void;
}
