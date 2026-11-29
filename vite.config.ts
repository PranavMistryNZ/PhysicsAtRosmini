import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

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

export default defineConfig({
  base: '/PhysicsAtRosmini/',
  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkMath],
        // A bad formula must stop the build instead of showing red text to students.
        rehypePlugins: [[rehypeKatex, { throwOnError: true }]],
      }),
    },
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
