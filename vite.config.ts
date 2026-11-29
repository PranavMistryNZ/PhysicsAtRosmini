import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { mdxOptions } from './mdxOptions.ts';

// GitHub Pages has no rewrites: a copy of index.html as 404.html makes deep links load the app.
const spaFallback = (): Plugin => {
  let outDir = '';
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    configResolved: (config) => {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle: () => copyFile(resolve(outDir, 'index.html'), resolve(outDir, '404.html')),
  };
};

// The MDX plugin checks the file name without its query, so it would also compile 'lesson.mdx?raw',
// which search needs as plain source. The hook filter keeps ?raw imports out of it.
const mdxLessons = (): Plugin => {
  const compiler = mdx(mdxOptions);

  return {
    ...compiler,
    enforce: 'pre',
    transform: {
      filter: { id: { exclude: /\?raw$/ } },
      async handler(code, id) {
        const result = await compiler.transform.call(this, code, id);

        // Only the code is passed on: the plugin's rollup source map type does not match Vite's.
        return result && { code: result.code };
      },
    },
  };
};

export default defineConfig({
  base: '/PhysicsAtRosmini/',
  plugins: [
    mdxLessons(),
    react(),
    spaFallback(),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    // Dates in fixtures and reports are made in UTC.
    globalSetup: ['src/test/globalSetup.ts'],
    setupFiles: ['src/test/setup.ts'],
  },
});
