import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const dirname = import.meta.dirname;
const src = resolve(dirname, 'src');

/**
 * One entry per barrel, named after its path under `src/` (without the
 * extension). `vue-tsc` emits the declarations with the same layout — `rootDir`
 * is `src` — so `dist/components/atoms/avatar/index.js` sits next to its
 * `index.d.ts`, and the `exports` map in package.json can point at both.
 */
function barrelEntries(): Record<string, string> {
  const entries: Record<string, string> = { index: resolve(src, 'index.ts') };
  const levels = readdirSync(resolve(src, 'components'), { withFileTypes: true }).filter(d =>
    d.isDirectory()
  );
  for (const level of levels) {
    const components = readdirSync(resolve(src, 'components', level.name), {
      withFileTypes: true,
    }).filter(d => d.isDirectory());
    for (const component of components) {
      entries[`components/${level.name}/${component.name}/index`] = resolve(
        src,
        'components',
        level.name,
        component.name,
        'index.ts'
      );
    }
  }
  for (const folder of ['composables', 'utils']) {
    for (const module of readdirSync(resolve(src, folder), { withFileTypes: true }).filter(d =>
      d.isDirectory()
    )) {
      entries[`${folder}/${module.name}/index`] = resolve(src, folder, module.name, 'index.ts');
    }
  }
  return entries;
}

export default defineConfig({
  plugins: [vue()],
  build: {
    lib: {
      entry: barrelEntries(),
      formats: ['es'],
      // `./styles` in package.json — every component's CSS, extracted once.
      cssFileName: 'styles',
    },
    rollupOptions: {
      // `@lucide/vue` is a peer: the icons drawn are those of the consumer's version.
      external: ['vue', 'quasar', /^@lucide\/vue(\/|$)/],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        globals: {
          vue: 'Vue',
          quasar: 'Quasar',
        },
      },
    },
    sourcemap: true,
  },
});
