/** The Atomic Design layers, in reading order. */
export type AtomicLevel = 'atoms' | 'molecules' | 'organisms' | 'templates' | 'pages';

/** A width the components are shown at: a phone, a tablet, a desktop. */
export interface Breakpoint {
  readonly name: string;
  readonly width: number;
}

/** How a component is shown in the showcase. */
export type ShowcaseMode =
  /** Drawn live, in place, at each width. */
  | 'live'
  /** In an iframe of its story: it opens an overlay that would cover the page. */
  | 'frame'
  /** Nothing to see (an audio-only component): a note says what it does. */
  | 'note';

/** One stories module, as the catalog needs it. */
export interface StoriesModuleInput {
  /** Where the module lives, e.g. `../../src/components/atoms/avatar/Avatar.stories.ts`. */
  readonly path: string;
  /** The default export's title, e.g. `01 - Atoms/Avatar`. */
  readonly title: string;
  /** The story exports, in declaration order when known. */
  readonly storyExports: readonly string[];
}

/** What can be changed without forking the component. */
export interface Customization {
  /** The `--storytype-…` custom properties the component reads, without the dashes. */
  readonly cssProperties: readonly string[];
  /** Built on Quasar components: the Quasar brand colours (`--q-primary`…) reach it. */
  readonly quasarBrand: boolean;
  /** Props that take a colour (`color`, `textColor`…). */
  readonly colorProps: readonly string[];
  /** Props that take visible text (`title`, `labels`, `footerText`…): translatable, rebrandable. */
  readonly textProps: readonly string[];
}

/** A component of the catalog. */
export interface CatalogEntry {
  /** The component's name, e.g. `CounterPanel`. */
  readonly name: string;
  readonly level: AtomicLevel;
  /** The Storybook title, e.g. `03 - Organisms/CounterPanel`. */
  readonly title: string;
  /** The story drawn in the showcase (its export name). */
  readonly story: string;
  /** The Storybook ids of that story and of the component's docs page. */
  readonly storyId: string;
  readonly docsId: string;
  /** The stories module path, to find the module again. */
  readonly path: string;
  readonly mode: ShowcaseMode;
  /** What the note says, for a component shown as a note. */
  readonly note?: string;
}

/** Per-component choices that the stories alone do not tell. */
export interface ShowcaseOverride {
  /** The story to draw, instead of `Default` or the first one. */
  readonly story?: string;
  readonly mode?: ShowcaseMode;
  readonly note?: string;
}

/** The catalog grouped by layer, in reading order, with empty layers left out. */
export interface CatalogLevel {
  readonly level: AtomicLevel;
  readonly label: string;
  readonly entries: readonly CatalogEntry[];
}
