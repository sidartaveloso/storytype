import type { PrintMode } from '../../../composables/use-print-mode/use-print-mode.types';
import type { DocumentChapter } from '../../../utils/use-case-reader/use-case-reader';
import type {
  StoryFacet,
  UseCaseReaderFormat,
  UseCaseReaderLabels,
} from '../../../utils/use-case-reader/use-case-reader.types';
import type {
  CastMember,
  DocumentRecord,
  UseCaseLabels,
  UseCaseStory,
  UseCaseViewData,
} from '../../../utils/use-case-view/use-case-view.types';
import type { ContentReaderLabels } from '../../organisms/content-reader/ContentReader.types';

/**
 * UseCaseReader — the use case view of a system read in three columns: on
 * the left, what the stories are picked by (who acts, the cast, the
 * technologies, the tasks) and the list of stories; in the middle, the
 * production line or the stories as a document; on the right, the guide of
 * the story in focus. It is mounted from one `UseCaseViewData`; what the
 * data lacks (a cast map, technologies, a registration) is left out.
 */
export interface UseCaseReaderType {
  models: UseCaseReaderModels;
  props: UseCaseReaderProps;
  emits: UseCaseReaderEmits;
}

/** The states the reader shares with whoever uses it (`v-model:<name>`). */
export interface UseCaseReaderModels {
  format: UseCaseReaderFormat;
  /** The id of the story in focus. */
  focused: string | undefined;
  /** What the stories are picked by, or `null`. */
  facet: StoryFacet;
  printMode: PrintMode;
  simpleReading: boolean;
  /** The cast map is open over the production line. */
  castMapOpen: boolean;
}

export interface UseCaseReaderProps {
  data: UseCaseViewData;
  /** Default `line` (`v-model:format`). */
  format?: UseCaseReaderFormat;
  /** Left out, the first story (`v-model:focused`). */
  focused?: string;
  /** Default `null` (`v-model:facet`). */
  facet?: StoryFacet;
  /** Default `color` (`v-model:printMode`). */
  printMode?: PrintMode;
  /** Default `false` (`v-model:simpleReading`). */
  simpleReading?: boolean;
  /** Default `false` (`v-model:castMapOpen`). */
  castMapOpen?: boolean;
  /** The id of the badge that marks a chip on the production line. */
  markedBadge?: string;
  /** The texts of the reader. Default English. */
  labels?: Partial<UseCaseReaderLabels>;
  /** The texts of the production line. Default English. */
  viewLabels?: Partial<UseCaseLabels>;
  /** The texts of the frame (the switches, the guide). Default English. */
  frameLabels?: Partial<ContentReaderLabels>;
}

export interface UseCaseReaderEmits {
  (e: 'update:format', format: UseCaseReaderFormat): void;
  (e: 'update:focused', id: string | undefined): void;
  (e: 'update:facet', facet: StoryFacet): void;
  (e: 'update:printMode', mode: PrintMode): void;
  (e: 'update:simpleReading', on: boolean): void;
  (e: 'update:castMapOpen', open: boolean): void;
  /** The person asked to print the document. Without a listener, the window prints. */
  (e: 'print'): void;
}

export interface UseCaseReaderSlots {
  /** The end of the toolbar: the actions of the project. */
  'toolbar-end'?: () => unknown;
  /** How each character looks, forwarded to the cards of the cast. */
  appearance?: (props: { member: CastMember }) => unknown;
  /** Replaces the scene of the story in the guide. */
  scene?: (props: { story: UseCaseStory }) => unknown;
  /** After the stories of a chapter of the document: the editor of the project. */
  'chapter-after'?: (props: { chapter: DocumentChapter; position: number }) => unknown;
  /** The code that opens the validation of the document. */
  code?: (props: { record: DocumentRecord }) => unknown;
}
