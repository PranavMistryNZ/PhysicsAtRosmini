import mdx from '@mdx-js/rollup';
import react from '@vitejs/plugin-react';
import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { lessonSearchTextPlugin } from './lessonSearchText.ts';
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

// The MDX plugin checks the file name without its query, so it would also compile 'lesson.mdx?search',
// which lessonSearchTextPlugin answers with plain text. The hook filter keeps ?search imports out of it.
const mdxLessons = (): Plugin => {
  const compiler = mdx(mdxOptions);

  return {
    ...compiler,
    enforce: 'pre',
    transform: {
      filter: { id: { exclude: /\?search$/ } },
      async handler(code, id) {
        const result = await compiler.transform.call(this, code, id);

        // Only the code is passed on: the plugin's rollup source map type does not match Vite's.
        return result && { code: result.code };
      },
    },
  };
};

const BASE_PATH = '/PhysicsAtRosmini/';

// The light scheme colours in src/theme/theme.ts: the config cannot import the MUI theme.
const LIGHT_PRIMARY = '#5b4cb3';
const LIGHT_BACKGROUND = '#eef2f7';

// Precaches the whole build on the first visit. Analytics and every other request stay network only, since there is no runtime caching.
// A new deploy installs in the background and takes over on the next load.
const offlineSite = () =>
  VitePWA({
    registerType: 'autoUpdate',
    workbox: {
      navigateFallback: `${BASE_PATH}index.html`,
      globPatterns: ['**/*.{js,css,html,woff2,png,svg}'],
    },
    manifest: {
      name: 'Physics@Rosmini',
      short_name: 'Physics',
      start_url: BASE_PATH,
      scope: BASE_PATH,
      display: 'standalone',
      theme_color: LIGHT_PRIMARY,
      background_color: LIGHT_BACKGROUND,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  });

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    lessonSearchTextPlugin(),
    mdxLessons(),
    react(),
    offlineSite(),
    spaFallback(),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
    // Dates in fixtures and reports are made in UTC.
    globalSetup: ['src/test/globalSetup.ts'],
    setupFiles: ['src/test/setup.ts'],
  },
});
