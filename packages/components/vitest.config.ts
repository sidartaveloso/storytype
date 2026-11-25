import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    // The specs of the library and those of the Storybook introduction.
    include: ['src/**/*.spec.ts', '.storybook/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.vue', 'src/**/*.ts'],
    },
  },
  resolve: {
    alias: {
      '@storytype/components': resolve(import.meta.dirname, 'src/index.ts'),
      quasar: 'quasar/dist/quasar.client.js',
    },
  },
});
