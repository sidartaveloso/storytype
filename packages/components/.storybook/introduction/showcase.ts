import { composeStory } from '@storybook/vue3';
import type { Component } from 'vue';
import { buildCatalog, customizationOf } from './catalog';
import type {
  CatalogEntry,
  Customization,
  ShowcaseOverride,
  StoriesModuleInput,
} from './catalog.types';

/*
 * The showcase reads the library itself: every stories module, every `.vue`
 * and every `.types.ts` under `src/components`. A component added there shows
 * up here with no change to this page. The packages that build on the library
 * and keep their stories on this shelf (`@storytype/intent-editor`) are read
 * the same way, from their own `src/components`.
 */

type StoriesModule = Readonly<Record<string, unknown>> & {
  readonly default?: { readonly title?: string };
  readonly __namedExportsOrder?: readonly string[];
};

const storiesModules = import.meta.glob<StoriesModule>(
  ['../../src/components/**/*.stories.ts', '../../../intent-editor/src/components/**/*.stories.ts'],
  {
    eager: true,
  }
);
const vueSources = import.meta.glob<string>(
  ['../../src/components/**/*.vue', '../../../intent-editor/src/components/**/*.vue'],
  { query: '?raw', import: 'default', eager: true }
);
const typesSources = import.meta.glob<string>(
  ['../../src/components/**/*.types.ts', '../../../intent-editor/src/components/**/*.types.ts'],
  { query: '?raw', import: 'default', eager: true }
);

/** What the stories alone do not tell: how to show the components that cannot be drawn in place. */
export const SHOWCASE_OVERRIDES: Readonly<Record<string, ShowcaseOverride>> = {
  AlarmAudio: {
    mode: 'note',
    note: 'An alarm you hear, not see: a synthesised chime that grows louder and more frequent until someone mutes it.',
  },
  AlertDialog: { mode: 'frame' },
  // One page on a phone, two across the spine from 640 px: the book shows what auto does.
  FlipBook: { story: 'PictureBook' },
};

const storyExportsOf = (module: StoriesModule): readonly string[] =>
  (module.__namedExportsOrder ?? Object.keys(module)).filter(
    name => name !== 'default' && !name.startsWith('__')
  );

const inputs: readonly StoriesModuleInput[] = Object.entries(storiesModules).map(
  ([path, module]) => ({
    path,
    title: module.default?.title ?? '',
    storyExports: storyExportsOf(module),
  })
);

/** Every component of the library, by layer and name. */
export const CATALOG: readonly CatalogEntry[] = buildCatalog(inputs, SHOWCASE_OVERRIDES);

/** How many stories document the library. */
export const STORY_COUNT: number = inputs.reduce((sum, i) => sum + i.storyExports.length, 0);

/** The entry's story as a Vue component, with the args of its meta and of the story. */
export function storyComponent(entry: CatalogEntry): Component | undefined {
  const module = storiesModules[entry.path];
  const story = module?.[entry.story];
  if (module?.default === undefined || story === undefined) return undefined;
  return composeStory(story as never, module.default as never) as unknown as Component;
}

/** What the entry's component lets you change, read from its source. */
export function customizationFor(entry: CatalogEntry): Customization {
  const folder = entry.path.slice(0, entry.path.lastIndexOf('/') + 1);
  return customizationOf(
    vueSources[`${folder}${entry.name}.vue`] ?? '',
    typesSources[`${folder}${entry.name}.types.ts`] ?? ''
  );
}

/** Where the entry's story and docs page open, in the Storybook window. */
export function storyHref(entry: CatalogEntry): string {
  return `./?path=/story/${entry.storyId}`;
}

export function docsHref(entry: CatalogEntry): string {
  return `./?path=/docs/${entry.docsId}`;
}

/** The entry's story alone, for an iframe. */
export function storyFrameSrc(entry: CatalogEntry): string {
  return `iframe.html?id=${entry.storyId}&viewMode=story`;
}
