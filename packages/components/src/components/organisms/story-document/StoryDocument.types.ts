import type { PrintMode } from '../../../composables/use-print-mode/use-print-mode.types';
import type { DocumentChapter } from '../../../utils/use-case-reader/use-case-reader';
import type { UseCaseReaderLabels } from '../../../utils/use-case-reader/use-case-reader.types';
import type {
  DocumentRecord,
  UseCaseViewData,
} from '../../../utils/use-case-view/use-case-view.types';

/**
 * StoryDocument — the stories of a view as one document, in sheets: the
 * cover, the definitions (the system, the cast, the technologies and the
 * terms), a chapter per scenario with each story as a numbered clause and
 * what its text names marked, and, when the document is registered, the
 * validation sheet. Every sheet carries the identifier and its position at
 * the foot. In black and white the sheets lose their colours on screen and
 * on paper.
 */
export interface StoryDocumentType {
  models: StoryDocumentModels;
  props: StoryDocumentProps;
  emits: StoryDocumentEmits;
}

export interface StoryDocumentModels {}

export interface StoryDocumentProps {
  data: UseCaseViewData;
  /** The id of the story in focus. */
  focused?: string;
  /** When not empty, these stories are lit and the others dimmed. */
  litStories?: readonly string[];
  /** Default `color`. */
  printMode?: PrintMode;
  /** Shows each story in plain words, when it has them. Default `false`. */
  simpleReading?: boolean;
  labels?: Partial<UseCaseReaderLabels>;
}

/** `focus`: the person picked a story; its id. */
export type StoryDocumentEmits = (e: 'focus', storyId: string) => void;

export interface StoryDocumentSlots {
  /** After the stories of a chapter: where a project puts its editor for the next story. */
  'chapter-after'?: (props: { chapter: DocumentChapter; position: number }) => unknown;
  /** The code that opens the validation, drawn by the project (a QR code). */
  code?: (props: { record: DocumentRecord }) => unknown;
}
