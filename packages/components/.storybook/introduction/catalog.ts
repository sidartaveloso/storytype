import { storyNameFromExport, toId } from 'storybook/internal/csf';
import type {
  AtomicLevel,
  Breakpoint,
  CatalogEntry,
  CatalogLevel,
  Customization,
  ShowcaseOverride,
  StoriesModuleInput,
} from './catalog.types';

/**
 * The widths every component is shown at, from the standard (§9.6): a phone,
 * a tablet and a desktop.
 */
export const BREAKPOINTS: readonly Breakpoint[] = [
  { name: 'Mobile', width: 375 },
  { name: 'Tablet', width: 768 },
  { name: 'Desktop', width: 1200 },
];

const LEVELS: readonly { readonly level: AtomicLevel; readonly label: string }[] = [
  { level: 'atoms', label: 'Atoms' },
  { level: 'molecules', label: 'Molecules' },
  { level: 'organisms', label: 'Organisms' },
  { level: 'templates', label: 'Templates' },
  { level: 'pages', label: 'Pages' },
];

/** The layer a stories title belongs to, in English or in the older Portuguese titles. */
export function levelOf(title: string): AtomicLevel | null {
  const section = (title.split('/')[0] ?? '').toLowerCase();
  if (/atom|átomo|atomo/.test(section)) return 'atoms';
  if (/molecul|molécula/.test(section)) return 'molecules';
  if (/organis/.test(section)) return 'organisms';
  if (/template/.test(section)) return 'templates';
  if (/page|página|pagina/.test(section)) return 'pages';
  return null;
}

/** The story the showcase draws: the override, `Default`, or the first one. */
export function showcaseStory(
  storyExports: readonly string[],
  override?: ShowcaseOverride
): string | undefined {
  if (override?.story && storyExports.includes(override.story)) return override.story;
  if (storyExports.includes('Default')) return 'Default';
  return storyExports[0];
}

/**
 * The catalog: one entry per stories module that sits in a layer, sorted by
 * layer and name. Modules with no story, or outside the layers, are left out.
 */
export function buildCatalog(
  modules: readonly StoriesModuleInput[],
  overrides: Readonly<Record<string, ShowcaseOverride>> = {}
): readonly CatalogEntry[] {
  const entries: CatalogEntry[] = [];
  for (const module of modules) {
    const level = levelOf(module.title);
    const name = module.title.split('/').at(-1)?.trim() ?? '';
    const override = overrides[name];
    const story = showcaseStory(module.storyExports, override);
    if (level === null || name === '' || story === undefined) continue;
    entries.push({
      name,
      level,
      title: module.title,
      story,
      storyId: toId(module.title, storyNameFromExport(story)),
      docsId: toId(module.title, 'docs'),
      path: module.path,
      mode: override?.mode ?? 'live',
      ...(override?.note ? { note: override.note } : {}),
    });
  }
  const rank = (level: AtomicLevel) => LEVELS.findIndex(l => l.level === level);
  return entries.sort((a, b) => rank(a.level) - rank(b.level) || a.name.localeCompare(b.name));
}

/** The catalog by layer, in reading order, without the empty layers. */
export function groupByLevel(entries: readonly CatalogEntry[]): readonly CatalogLevel[] {
  return LEVELS.map(({ level, label }) => ({
    level,
    label,
    entries: entries.filter(e => e.level === level),
  })).filter(group => group.entries.length > 0);
}

const COLOR_PROP = /colou?r$/i;
const TEXT_PROP = /(label|labels|text|title|titulo|subtitulo|message)$/i;

/** The prop names of the component's `…Props` declaration, in its `.types.ts`. */
export function propNamesOf(typesSource: string): readonly string[] {
  const body = /export\s+(?:interface|type)\s+\w*Props\b[^{]*\{([\s\S]*?)\n\}/.exec(
    typesSource
  )?.[1];
  if (body === undefined) return [];
  return [...body.matchAll(/^\s+(?:readonly\s+)?(\w+)\??:/gm)].map(m => m[1] ?? '').filter(Boolean);
}

/**
 * What a component lets you change without forking it, read from its source:
 * the `--storytype-…` custom properties its `.vue` reads, whether it is built
 * on Quasar components (which follow the Quasar brand colours), and the props
 * of its `.types.ts` that take a colour or visible text.
 */
export function customizationOf(vueSource: string, typesSource = ''): Customization {
  const names = [...vueSource.matchAll(/var\(\s*--(storytype-[a-z0-9-]+)/g)].map(m => m[1] ?? '');
  const props = propNamesOf(typesSource);
  return {
    cssProperties: [...new Set(names)].filter(Boolean).sort(),
    quasarBrand: /<q-[a-z]/.test(vueSource),
    colorProps: props.filter(p => COLOR_PROP.test(p)),
    textProps: props.filter(p => TEXT_PROP.test(p)),
  };
}

/**
 * The one scale at which the frames of `breakpoints`, side by side with `gap`
 * px between them, fill `available` px. Never above 1, never below 0.05.
 */
export function stripScale(
  available: number,
  breakpoints: readonly Breakpoint[],
  gap: number
): number {
  const total = breakpoints.reduce((sum, b) => sum + b.width, 0);
  const room = available - gap * Math.max(0, breakpoints.length - 1);
  if (total <= 0 || room <= 0) return 0.05;
  return Math.max(0.05, Math.min(1, room / total));
}

/** The scale that fits a frame `width` px wide into a thumbnail `thumbnail` px wide. */
export function thumbnailScale(width: number, thumbnail: number): number {
  return width <= 0 ? 1 : Math.min(1, thumbnail / width);
}
