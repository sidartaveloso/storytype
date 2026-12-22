/**
 * The data of a use case view: a production line where every story of a
 * system walks through stations, from the written text to the announcement.
 *
 * Everything here is data. No component fixes the stations, the badges or
 * how many of them there are: the map, the rails and the evidence trail are
 * laid out from the lists they receive. A page is mounted from one
 * `UseCaseViewData` (usually read from a JSON file) and the labels of the
 * language it is written in.
 */

/** A station of the line. The order of the list is the order of the line. */
export interface UseCaseStation {
  readonly id: string;
  /** The short name shown on the map and over the rails (`Specified`). */
  readonly label: string;
  /** What reaching the station means, shown in the explanation and on hover. */
  readonly description: string;
}

/** A mark a story may carry (a simulated outside service, for instance). */
export interface UseCaseBadge {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

/** How ready a surface (CLI, panel, app, MCP…) is for a story. */
export type SurfaceStatus = 'ready' | 'partial' | 'missing';

/** A surface through which the story reaches the person. */
export interface StorySurface {
  /** The key of the surface across stories. Left out, the label. */
  readonly id?: string;
  readonly label: string;
  readonly status: SurfaceStatus;
  /** The id of the branch stage the surface has reached (an id of `branching.stages`). Left out, not even the first. */
  readonly stage?: string;
  /** Why the surface is at its stage, shown on hover. */
  readonly reason?: string;
}

/** A stage of the branch of each surface: the same stages for every surface, in order. */
export interface UseCaseBranchStage {
  readonly id: string;
  readonly label: string;
  readonly description: string;
}

/**
 * Where the line opens into one branch per surface the story requires. The
 * story stays at the station before it while any branch has not reached the
 * last stage: the furthest-behind branch holds it.
 */
export interface UseCaseBranching {
  /** The station that opens into branches: an index of `stations`, from zero. */
  readonly station: number;
  readonly stages: readonly UseCaseBranchStage[];
}

/** A task that cites the story. */
export interface StoryTask {
  readonly id: string;
  /** The status as the task tracker writes it (`in-progress`, `done`). */
  readonly status: string;
  /** Whether the task is still open. */
  readonly open: boolean;
  /** The title of the task, as the tracker has it. */
  readonly title?: string;
  /** The priority of the task, as the tracker writes it (`high`). */
  readonly priority?: string;
}

/** A technology the stories cite (a protocol, a runtime, a service). */
export interface UseCaseTechnology {
  readonly id: string;
  readonly label: string;
  /** What the technology is for in the system, shown on hover. */
  readonly description?: string;
}

export const STORY_MARK_KINDS = ['actor', 'surface', 'system', 'technology', 'term'] as const;

/** What a marked stretch of the text of a story is. */
export type StoryMarkKind = (typeof STORY_MARK_KINDS)[number];

/** A stretch of the text of a story. With `mark`, the stretch names something. */
export interface StorySegment {
  readonly text: string;
  readonly mark?: StoryMarkKind;
  /** The id of what the stretch names (a character, a surface, a technology, a term). */
  readonly ref?: string;
}

/** The drawing of a story: the scene it describes, as a picture. */
export interface StoryScene {
  readonly src: string;
  /** What the scene shows, for who does not see it. */
  readonly alt: string;
  readonly author?: string;
  readonly license?: string;
}

/** Where the tie between a character and a story was read from. */
export interface StoryCharacter {
  readonly id: string;
  readonly name: string;
  /** Where the tie was read from, already written for the reader (`cast and code`). */
  readonly origin: string;
  /** A longer note shown on hover (the files the tie was read from). */
  readonly note?: string;
}

/** A user story, stopped at the station it has reached. */
export interface UseCaseStory {
  readonly id: string;
  /** The text on the chip. Left out, the id without its first segment (`HU-TR-01` → `TR-01`). */
  readonly shortId?: string;
  readonly title: string;
  /** Who acts, already written for the reader. */
  readonly actor: string;
  /** The id of the scenario. */
  readonly scenario: string;
  /** The id of the use case. */
  readonly useCase: string;
  /** The station it is stopped at: an index of `stations`, from zero. */
  readonly station: number;
  /** Part of it already sits at the next station. */
  readonly ahead?: boolean;
  /** Out of the line (it will not walk the stations). */
  readonly offLine?: boolean;
  readonly surfaces: readonly StorySurface[];
  /** Why it is stopped where it is. */
  readonly reason: string;
  /** Ids of `badges`. */
  readonly badges: readonly string[];
  readonly nextStep: string;
  /** The order of the priority it belongs to, or `null`. */
  readonly priority: number | null;
  readonly tasks: readonly StoryTask[];
  readonly characters?: readonly StoryCharacter[];
  /** Ids of `technologies`. */
  readonly technologies?: readonly string[];
  /** The title in stretches, with what each one names. Left out, the title as plain text. */
  readonly text?: readonly StorySegment[];
  /** The story in plain words, for who is not from the trade. */
  readonly plainWords?: string;
  readonly scene?: StoryScene;
}

/**
 * A use case: a group of stories of a scenario. The same id may appear in
 * more than one scenario; a story belongs to the pair (scenario, use case).
 */
export interface UseCase {
  readonly id: string;
  /** The id of the scenario. */
  readonly scenario: string;
  readonly title: string;
}

/** A scenario: a group of use cases with a reason to exist. */
export interface UseCaseScenario {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Where the scenario comes from, shown in the explanation. */
  readonly origin?: string;
}

/** An item of the priority order. */
export interface UseCasePriority {
  readonly order: number;
  /** The id of the scenario. */
  readonly scenario: string;
  /** Ids of the use cases, in the order to work on them. */
  readonly useCases: readonly string[];
  readonly reason: string;
}

/** A term of the glossary. */
export interface UseCaseTerm {
  readonly term: string;
  readonly meaning: string;
}

/** The portrait of a character, with the credit to who made it. */
export interface CastPortrait {
  readonly src: string;
  readonly author?: string;
  readonly title?: string;
  readonly license?: string;
  /** Where the image comes from (a page with the original). */
  readonly source?: string;
}

export const CAST_IMAGE_KINDS = ['avatar', 'portrait', 'scene'] as const;

/**
 * What an image of a character is for: `avatar`, the small round face;
 * `portrait`, the 3x4 picture of the card; `scene`, the character in action.
 */
export type CastImageKind = (typeof CAST_IMAGE_KINDS)[number];

/** An image of a character, with the credit to who made it. */
export interface CastImage extends CastPortrait {
  readonly kind: CastImageKind;
  /** What the image shows, for who does not see it. */
  readonly alt?: string;
}

/** A story a character takes part in. */
export interface CastStory {
  /** The id of the story. */
  readonly story: string;
  /** Where the tie was read from (`cast`, `code`). */
  readonly origins: readonly string[];
}

/** A character of the cast that names the examples of the system. */
export interface CastMember {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  /** Why this character plays the part. */
  readonly why: string;
  /** A real person, not fiction. */
  readonly realPerson?: boolean;
  readonly portrait?: CastPortrait;
  /** Every image the system has of the character, by what each is for. */
  readonly images?: readonly CastImage[];
  /** Who acts through the character, as `actor` reads in the stories. */
  readonly actor?: string;
  /**
   * How the character looks, when the identity of the system declares it.
   * Kept open: the card shows it through its `appearance` slot.
   */
  readonly appearance?: Readonly<Record<string, unknown>>;
  readonly stories: readonly CastStory[];
  /** How many test files the character appears in. */
  readonly tests: number;
}

/** An item of a pending list. */
export interface PendingItem {
  readonly label: string;
  /** The id of a story, when the item is one. */
  readonly story?: string;
}

/**
 * Something the system still lacks: a character with no test, a story with
 * no character, the identity of the system under a prism, a piece for a
 * channel of announcement. Shown as a list with a heading.
 */
export interface UseCasePending {
  /** What is lacking, as a key (`cast`, `identity`, `announcement`). */
  readonly kind: string;
  readonly label: string;
  /** The prism (audience) the item is about, when it depends on one. */
  readonly prism?: string;
  readonly items: readonly PendingItem[];
}

/** The system itself, as a stop of the cast map. */
export interface CastMapSystem {
  readonly name: string;
  readonly role: string;
}

/** A stop of a line of the cast map: a character or the system. */
export type CastMapNode =
  | { readonly kind: 'member'; readonly member: string }
  | { readonly kind: 'system' };

/**
 * A line of the cast map: who talks to whom, in order. `links[i]` is what
 * the stop `i` does to the stop `i + 1` (`warns and asks`).
 */
export interface CastMapLine {
  readonly nodes: readonly CastMapNode[];
  readonly links: readonly string[];
  /** A sentence under the line (the way back, for instance). */
  readonly note?: string;
}

/** The cast map: the characters tied to each other through the system. */
export interface CastMapData {
  readonly system: CastMapSystem;
  readonly lines: readonly CastMapLine[];
}

/** The cast of the system and what it still lacks. */
export interface UseCaseCast {
  readonly members: readonly CastMember[];
  readonly pending: readonly UseCasePending[];
  readonly map?: CastMapData;
}

export const DOCUMENT_STATUSES = ['valid', 'superseded', 'revoked'] as const;

/** Whether a registered document still stands. */
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

/** The fingerprint of a registered document. */
export interface DocumentIntegrity {
  /** The name of the algorithm, as it is shown (`SHA-256`). */
  readonly algorithm: string;
  readonly hash: string;
}

/** The registration of a version of the document: what makes it unique and checkable. */
export interface DocumentRecord {
  readonly identifier: string;
  readonly validationKey: string;
  readonly version: string;
  /** The day it was registered (ISO date). */
  readonly registeredAt: string;
  readonly responsible: string;
  readonly status: DocumentStatus;
  readonly integrity?: DocumentIntegrity;
  /** Where the document is validated. */
  readonly validationUrl?: string;
  /** The image of the code that opens the validation (a URL or a data URI). */
  readonly validationCode?: string;
}

/** The stories as one document: the system it is about and its registration. */
export interface UseCaseDocument {
  /** The name of the system, as the definitions and the marks call it. */
  readonly system: string;
  /** What the system is, in a sentence, for the definitions. */
  readonly systemMeaning: string;
  /** Without it, the document is a draft: no key, no validation sheet. */
  readonly record?: DocumentRecord;
}

/**
 * What matters in a capture, in fractions of the image: the small picture of
 * the trail is cropped around it, and the viewer frames its variants on it.
 */
export interface EvidenceFocalPoint {
  /** 0 = left, 1 = right. */
  readonly x: number;
  /** 0 = top, 1 = bottom. */
  readonly y: number;
  /** How much around the point must stay in view, on the scale of the shorter side. Default 0.1. */
  readonly radius?: number;
}

/** A capture of what a story guarantees, as seen at one station. */
export interface StoryEvidence {
  /** The station, from one, as it is numbered on the page. */
  readonly station: number;
  readonly label: string;
  /** The image (a URL, a path or a data URI). */
  readonly src: string;
  readonly caption: string;
  /** Where the capture was read from. */
  readonly source: string;
  /** What matters in the capture. Without it, the centre. */
  readonly focalPoint?: EvidenceFocalPoint;
}

/** The evidence of every story. */
export interface UseCaseEvidences {
  readonly generatedAt: string;
  readonly commit: string;
  /** The moment every capture shows (`What the story guarantees, seen at each station.`). */
  readonly moment?: string;
  /** The captures of each story, by the id of the story. */
  readonly stories: Readonly<Record<string, readonly StoryEvidence[]>>;
}

/** All the data of a use case view. */
export interface UseCaseViewData {
  readonly title: string;
  /** The paragraph under the title. */
  readonly lead: string;
  /** The day the view was made (ISO date). */
  readonly generatedAt: string;
  readonly stations: readonly UseCaseStation[];
  readonly badges: readonly UseCaseBadge[];
  readonly scenarios: readonly UseCaseScenario[];
  readonly useCases: readonly UseCase[];
  readonly stories: readonly UseCaseStory[];
  readonly priorities: readonly UseCasePriority[];
  /** What the view is made from, and what can be trusted. */
  readonly provenance: readonly string[];
  readonly glossary: readonly UseCaseTerm[];
  /** What having no priority means. */
  readonly noPriority: string;
  readonly cast?: UseCaseCast;
  readonly evidences?: UseCaseEvidences;
  /** The branches by surface. Left out, the line has no branches. */
  readonly branching?: UseCaseBranching;
  /** What the system still lacks, outside the cast. */
  readonly pending?: readonly UseCasePending[];
  readonly technologies?: readonly UseCaseTechnology[];
  /** Every task of the tracker, to show the ones that cite no story. Left out, only the cited ones. */
  readonly tasks?: readonly StoryTask[];
  readonly document?: UseCaseDocument;
}

/** The state of a station on the rail of one use case. */
export type StationState = 'occupied' | 'passed' | 'partial' | 'ahead';

/** A station on the rail of one use case. */
export interface RailStop {
  readonly index: number;
  readonly state: StationState;
  /** The stories stopped here. */
  readonly stories: readonly UseCaseStory[];
  /** How many stories of the use case are past this station. */
  readonly passed: number;
  readonly total: number;
}

/** A station on the map of the whole line. */
export interface MapStop {
  readonly index: number;
  readonly state: Exclude<StationState, 'partial'>;
  readonly count: number;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

/** The filter of the view: a station, a badge or a surface whose branch has not reached the end. */
export type UseCaseFilter =
  | { readonly kind: 'station'; readonly value: number }
  | { readonly kind: 'badge'; readonly value: string }
  | { readonly kind: 'surface'; readonly value: string }
  | null;

/** A surface of the view, by its key, as it appears across the stories. */
export interface ViewSurface {
  readonly id: string;
  readonly label: string;
}

/** The branch of a surface on the map: how many stories are at each stage. */
export interface SurfaceBranch {
  readonly surface: ViewSurface;
  /** How many stories have not even reached the first stage. */
  readonly notStarted: number;
  /** By stage, in the order of the stages, how many stories are there. */
  readonly stages: readonly number[];
  /** How many stories require the surface. */
  readonly total: number;
}

/** Counting words: the text for one and for many. */
export type CountLabel = (count: number) => string;

/**
 * Every text of the view. The defaults are in English; a page in another
 * language passes its own (`USE_CASE_LABELS_PT_BR` is ready for Brazilian
 * Portuguese).
 */
export interface UseCaseLabels {
  stories: CountLabel;
  storiesStopped: CountLabel;
  allPassed: string;
  somePassed: (passed: number, total: number) => string;
  noneArrived: string;
  legendOccupied: string;
  legendPassed: string;
  legendNotReached: string;
  legendAhead: string;
  legendBadged: string;
  whereStoriesAre: (count: number) => string;
  priorityOrder: string;
  markedNote: (count: number) => string;
  mapTitle: string;
  mapHint: string;
  mapStation: (position: number, label: string, count: number) => string;
  filterBy: string;
  showAll: string;
  explanation: string;
  generatedOn: (date: string) => string;
  noPriorityTitle: string;
  priority: (order: number) => string;
  noPriority: string;
  priorityStories: (count: number, withoutTask: number) => string;
  rail: (useCase: string) => string;
  offLine: string;
  reachesBy: (surfaces: string) => string;
  noSurface: string;
  surfaceStatus: Record<SurfaceStatus, string>;
  pendingTasks: (tasks: string) => string;
  noPendingTask: string;
  station: (position: number, label: string) => string;
  withPartAhead: string;
  goToStory: string;
  characters: string;
  noCharacter: string;
  emptyScenario: string;
  castTitle: string;
  castLead: string;
  castPending: string;
  castComplete: string;
  castStoriesOf: (name: string) => string;
  /** The name of a cast card for screen readers. */
  castMember: (name: string, count: number, total: number) => string;
  castFromCode: (count: number) => string;
  castOnlyCast: string;
  castNoTest: string;
  castTests: CountLabel;
  castRealPerson: string;
  portraitOf: (name: string) => string;
  portraits: string;
  by: (author: string) => string;
  evidence: string;
  evidenceOf: (story: string) => string;
  evidenceTrail: (story: string, moment: string) => string;
  openCapture: (position: number, label: string, caption: string) => string;
  evidenceEmpty: string;
  evidenceSource: (source: string, date: string, commit: string) => string;
  branchesTitle: (station: string) => string;
  branchesHint: string;
  branchOf: (surface: string, done: number, total: number) => string;
  branchStage: (stage: string, count: number) => string;
  notStarted: string;
  surfacesTitle: string;
  surfacesLead: string;
  storyColumn: string;
  surfaceColumn: (surface: string) => string;
  heldBy: (surface: string, stage: string) => string;
  previousStation: string;
  nextStation: string;
  close: string;
}
