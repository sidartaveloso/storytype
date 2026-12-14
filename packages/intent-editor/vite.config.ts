import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const src = resolve(import.meta.dirname, 'src');

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: { index: resolve(src, 'index.ts') },
      formats: ['es'],
      // `./styles` in package.json: only what this package draws. The editor
      // underneath brings its own, from `@storytype/components/styles`.
      cssFileName: 'styles',
    },
    rollupOptions: {
      // Peers: the session and the editor underneath are those of the project.
      external: ['vue', /^@storytype\/components(\/|$)/, /^@prisma-intent\//],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
    sourcemap: true,
  },
});
