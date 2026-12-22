import type { PrintMode } from '../../composables/use-print-mode/use-print-mode.types';
import type { DocumentStatus, StoryMarkKind } from '../use-case-view/use-case-view.types';

export const USE_CASE_READER_FORMATS = ['line', 'document'] as const;

/** How the middle of the reader is shown: the production line or the stories as a document. */
export type UseCaseReaderFormat = (typeof USE_CASE_READER_FORMATS)[number];

export const STORY_FACET_KINDS = ['actor', 'member', 'technology', 'task'] as const;

/** What the stories are picked by: who acts, a character, a technology or a task. */
export type StoryFacetKind = (typeof STORY_FACET_KINDS)[number];

/** The pick of the reader, one at a time. `null`: every story. */
export type StoryFacet = { readonly kind: StoryFacetKind; readonly value: string } | null;

/** An entry of a facet list: something the stories are picked by, and how many it picks. */
export interface FacetEntry {
  readonly id: string;
  readonly label: string;
  /** How many stories it picks. */
  readonly count: number;
  /** A longer text, on hover. */
  readonly hint?: string;
  /** A second line under the label. */
  readonly detail?: string;
  /** The picture of the entry (the avatar of a character). */
  readonly image?: string;
  /** Written in the fixed-width face (an id, a number). */
  readonly code?: boolean;
}

/** Every text of the reader. The defaults are in English. */
export interface UseCaseReaderLabels {
  formatSwitch: string;
  formats: Record<UseCaseReaderFormat, string>;
  facets: Record<StoryFacetKind, string>;
  showAll: string;
  storiesPicked: (count: number) => string;
  citesNoStory: string;
  castMap: string;
  castMapLead: string;
  castMapStories: (count: number) => string;
  system: string;
  marks: Record<StoryMarkKind, string>;
  storyInFocus: string;
  plainWords: string;
  whereItIs: string;
  stationOf: (position: number, total: number, label: string) => string;
  reachesBy: string;
  notStarted: string;
  whatIsMissing: string;
  tasks: string;
  noTask: string;
  taskOpen: string;
  taskClosed: string;
  scene: string;
  noScene: string;
  cast: string;
  definitions: string;
  definitionsLead: string;
  inTheCast: (name: string, role: string) => string;
  chapter: (position: number) => string;
  storiesInChapters: (stories: number, chapters: number) => string;
  documentKind: string;
  draft: string;
  registered: string;
  statuses: Record<DocumentStatus, string>;
  identifier: string;
  validationKey: string;
  version: string;
  registeredOn: string;
  responsible: string;
  status: string;
  content: string;
  integrity: (algorithm: string) => string;
  verifiable: string;
  authenticity: string;
  authenticityLead: string;
  validationCode: string;
  validationCodeHint: string;
  steps: readonly { readonly title: string; readonly text: string }[];
  sheetOf: (position: number, total: number) => string;
  sheetFormat: string;
  sheets: (count: number) => string;
  printMode: string;
  printModes: Record<PrintMode, string>;
  print: string;
}
