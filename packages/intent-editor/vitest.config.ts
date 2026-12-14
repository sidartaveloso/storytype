import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

const components = resolve(import.meta.dirname, '../components');

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.ts', 'src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      // The editor underneath from its source: the specs do not wait for its build.
      '@storytype/components': resolve(components, 'src/index.ts'),
      quasar: resolve(components, 'node_modules/quasar/dist/quasar.client.js'),
    },
  },
});
