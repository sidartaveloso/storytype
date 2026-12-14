import { resolve } from 'node:path';
import type { StorybookConfig } from '@storybook/vue3-vite';

const config: StorybookConfig = {
  stories: [
    // The introduction opens the Storybook: the shelf, live, and how to use it.
    './introduction/Introduction.mdx',
    './introduction/Introduction.stories.ts',
    // The sounds of @storytype/sounds, with the credit to who made them.
    './sounds/Sounds.stories.ts',
    '../src/components/**/*.stories.ts',
    // The editor by intention (@storytype/intent-editor): another package, the same shelf.
    '../../intent-editor/src/components/**/*.stories.ts',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // The earshot catalogue's files (@storytype/sounds-earshot), served as they are.
  staticDirs: [
    { from: '../../sounds-earshot/files', to: '/earshot' },
    // The sample portraits of the use case view (philosophers, from engravings in the public domain).
    { from: './use-case-view', to: '/use-case-view' },
  ],
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  // The stories of the other packages take this library from its source, not
  // from a build that may be stale or missing.
  viteFinal: config => ({
    ...config,
    resolve: {
      ...config.resolve,
      alias: {
        ...config.resolve?.alias,
        '@storytype/components': resolve(import.meta.dirname, '../src/index.ts'),
      },
    },
  }),
};

export default config;
