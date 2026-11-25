import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
  // The sound layer from its source, so the tests never read a stale build.
  resolve: {
    alias: { '@storytype/sounds': resolve(import.meta.dirname, '../sounds/src/index.ts') },
  },
});
