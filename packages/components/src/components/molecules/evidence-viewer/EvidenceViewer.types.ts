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
 * EvidenceViewer — the captures of a story over the whole screen. It is the
 * dialog (Esc and × close, the focus goes to × and comes back) around ONE
 * `ImageVariantsViewer`, which gets the captures as its collection, one image
 * per station. Walking the captures, their names, the variants framed on what
 * matters in each one (`focalPoint`), the layouts, the zoom, the filters, the
 * full screen and the copy are all the image viewer's. The header of the image
 * viewer says the caption of the capture in view, the story and the source.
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
   * The layout the image viewer opens in. Default `focus-side`: the strip of
   * captures at the side, and the capture free of it.
   */
  layout?: ViewerLayout;
  /**
   * The variants of each capture, passed to the image viewer. Default `false`:
   * none, the capture is read whole. Give a list (`DEFAULT_VARIANTS`, the
   * ones of the image viewer, or your own) to frame each capture in presets.
   */
  variants?: readonly ImageVariant[] | false;
  /** Where to teleport the viewer. Default `body`; `null` renders it in place. */
  teleportTo?: string | null;
}

/** `update:open`: closed by the person. `update:index`: moved to another capture. */
export interface EvidenceViewerEmits {
  (e: 'update:open', open: boolean): void;
  (e: 'update:index', index: number): void;
}
