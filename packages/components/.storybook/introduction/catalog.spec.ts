import { describe, expect, it } from 'vitest';
import {
  BREAKPOINTS,
  buildCatalog,
  customizationOf,
  groupByLevel,
  levelOf,
  propNamesOf,
  showcaseStory,
  stripScale,
  thumbnailScale,
} from './catalog';
import type { StoriesModuleInput } from './catalog.types';

const module = (title: string, storyExports: string[]): StoriesModuleInput => ({
  path: `../../src/components/${title}.stories.ts`,
  title,
  storyExports,
});

describe('levelOf', () => {
  it.each([
    ['01 - Atoms/Avatar', 'atoms'],
    ['01 - Átomos/Avatar', 'atoms'],
    ['02 - Molecules/ConnectionStatus', 'molecules'],
    ['02 - Moléculas/RadioList', 'molecules'],
    ['03 - Organisms/CounterPanel', 'organisms'],
    ['04 - Templates/PrintSheet', 'templates'],
    ['05 - Pages/Home', 'pages'],
  ] as const)('%s is in %s', (title, level) => {
    expect(levelOf(title)).toBe(level);
  });

  it('a title outside the layers has none', () => {
    expect(levelOf('Introduction/Blocks')).toBeNull();
  });
});

describe('showcaseStory', () => {
  it('prefers the override, then Default, then the first story', () => {
    expect(showcaseStory(['Default', 'Loading'], { story: 'Loading' })).toBe('Loading');
    expect(showcaseStory(['Loading', 'Default'])).toBe('Default');
    expect(showcaseStory(['Connected', 'Alert'])).toBe('Connected');
    expect(showcaseStory([])).toBeUndefined();
  });

  it('ignores an override that names no story', () => {
    expect(showcaseStory(['Default'], { story: 'Gone' })).toBe('Default');
  });
});

describe('buildCatalog', () => {
  const catalog = buildCatalog(
    [
      module('04 - Templates/PrintSheet', ['Default']),
      module('02 - Molecules/ConnectionStatus', ['Connected', 'Alert']),
      module('01 - Atoms/Avatar', ['Default']),
      module('01 - Atoms/AlarmAudio', ['Default']),
      module('Introduction/Blocks', ['Page']),
      module('02 - Molecules/Empty', []),
    ],
    {
      AlarmAudio: { mode: 'note', note: 'Plays a sound.' },
      ConnectionStatus: { story: 'Alert' },
    }
  );

  it('one entry per component in a layer, by layer and then by name', () => {
    expect(catalog.map(e => e.name)).toEqual([
      'AlarmAudio',
      'Avatar',
      'ConnectionStatus',
      'PrintSheet',
    ]);
  });

  it('builds the Storybook ids of the story and of the docs page', () => {
    const status = catalog.find(e => e.name === 'ConnectionStatus');
    expect(status).toMatchObject({
      story: 'Alert',
      storyId: '02-molecules-connectionstatus--alert',
      docsId: '02-molecules-connectionstatus--docs',
      mode: 'live',
    });
  });

  it('carries the mode and the note of the overrides', () => {
    expect(catalog.find(e => e.name === 'AlarmAudio')).toMatchObject({
      mode: 'note',
      note: 'Plays a sound.',
    });
  });

  it('groups by layer, in reading order, without empty layers', () => {
    expect(groupByLevel(catalog).map(g => [g.label, g.entries.length])).toEqual([
      ['Atoms', 2],
      ['Molecules', 1],
      ['Templates', 1],
    ]);
  });
});

describe('customizationOf', () => {
  it('lists the --storytype- custom properties once, sorted', () => {
    const source = `
      $bg: var(--storytype-panel-bg, #111);
      color: var( --storytype-panel-fg, #fff);
      border-color: var(--storytype-panel-bg);
      gap: var(--other-gap);`;
    expect(customizationOf(source)).toEqual({
      cssProperties: ['storytype-panel-bg', 'storytype-panel-fg'],
      quasarBrand: false,
      colorProps: [],
      textProps: [],
    });
  });

  it('reads the colour and text props of the Props declaration only', () => {
    const types = `
export interface CardModels {}

export interface CardProps {
  /** The heading. */
  headerText: string;
  content?: string[];
  readonly color?: string;
  footerColor?: string;
  labels?: Partial<CardLabels>;
}

export interface CardLabels {
  title: string;
}`;
    expect(customizationOf('', types)).toMatchObject({
      colorProps: ['color', 'footerColor'],
      textProps: ['headerText', 'labels'],
    });
  });

  it('sees the Quasar components', () => {
    expect(customizationOf('<q-btn color="primary" />').quasarBrand).toBe(true);
    expect(customizationOf('<button class="q-like" />').quasarBrand).toBe(false);
  });
});

describe('propNamesOf', () => {
  it('reads the props of a type alias too, and nothing without a Props declaration', () => {
    expect(
      propNamesOf('export type ButtonProps = {\n  readonly icon?: string;\n  size: number;\n}')
    ).toEqual(['icon', 'size']);
    expect(propNamesOf('export interface Other {\n  a: string;\n}')).toEqual([]);
  });
});

describe('sizes', () => {
  it('the widths are the standard ones: phone, tablet and desktop', () => {
    expect(BREAKPOINTS.map(b => b.width)).toEqual([375, 768, 1200]);
  });

  it('the three widths fill the strip at one scale', () => {
    // 375 + 768 + 1200 = 2343 px of frames, and 2 gaps of 10 px.
    expect(stripScale(2343 / 4 + 20, BREAKPOINTS, 10)).toBe(0.25);
    expect(stripScale(10_000, BREAKPOINTS, 10)).toBe(1);
    expect(stripScale(15, BREAKPOINTS, 10)).toBe(0.05);
  });

  it('a frame shrinks to the thumbnail, and never grows', () => {
    expect(thumbnailScale(1200, 300)).toBe(0.25);
    expect(thumbnailScale(200, 300)).toBe(1);
    expect(thumbnailScale(0, 300)).toBe(1);
  });
});
