import type {
  StoryEvidence,
  UseCaseLabels,
} from '../../../utils/use-case-view/use-case-view.types';
import type {
  ImageVariant,
  ImageVariantsViewerPartialLabels,
  ViewerLayout,
} from '../../organisms/image-variants-viewer/ImageVariantsViewer.types';

/**
 * EvidenceViewer — a capture of a story, enlarged over the whole screen,
 * with its station, caption and source, and arrows to the captures of the
 * stations before and after. Esc closes, ← and → move.
 *
 * The captures are drawn by `ImageVariantsViewer`, as one collection: its
 * layouts (focus, focus with the strip at the side, gallery and immersive),
 * its variants framed on what matters in each capture (`focalPoint`), its
 * zoom, its filters, the full screen and the copy are all there.
 */
export interface EvidenceViewerType {
  models: EvidenceViewerModels;
  props: EvidenceViewerProps;
  emits: EvidenceViewerEmits;
}

export interface EvidenceViewerModels {
  /** Whether the viewer is open (`v-model:open`). */
  open: boolean;
  /** The position of the capture shown, in `evidences` (`v-model:index`). */
  index: number;
}

export interface EvidenceViewerProps {
  /** The id of the story. */
  storyId: string;
  /** The captures of the story, in the order of the stations. */
  evidences: readonly StoryEvidence[];
  /** When the captures were made (ISO). */
  generatedAt: string;
  /** The commit the captures were made on. */
  commit: string;
  /** Open or closed. Default closed. */
  open?: boolean;
  /** The position of the capture shown. Default 0. */
  index?: number;
  /** The texts of the viewer. Default English. */
  labels?: Partial<UseCaseLabels>;
  /** The texts of the image viewer inside it. Default English (`IMAGE_VIEWER_LABELS`). */
  imageViewerLabels?: ImageVariantsViewerPartialLabels;
  /**
   * The layout the image viewer opens in. Default `focus-side`: the strips of
   * captures and of variants at the side, and the capture free of them.
   */
  layout?: ViewerLayout;
  /** The variants of each capture. Default: the ones of the image viewer. */
  variants?: readonly ImageVariant[];
  /** Where to teleport the viewer. Default `body`; `null` renders it in place. */
  teleportTo?: string | null;
}

/** `update:open`: closed by the person. `update:index`: moved to another capture. */
export interface EvidenceViewerEmits {
  (e: 'update:open', open: boolean): void;
  (e: 'update:index', index: number): void;
}
