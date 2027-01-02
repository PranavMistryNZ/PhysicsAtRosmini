// Runs after vite build: opens every page of the built app in a browser and saves it as its own HTML file,
// so each address answers with status 200 and readable text. The app still starts as before and replaces it.
import { chromium, type Page } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { preview } from 'vite';
import { pageHtml, routeFile, routeOf, sitemapXml, type PageSnapshot } from './prerenderPage.ts';

const OUT_DIR = resolve('dist');
const PARALLEL_PAGES = 4;
const VIEWPORT = { width: 1280, height: 800 };
const FAILED_TITLE = /^Page (not found|failed to load)/;

const inParallel = async <T>(pages: readonly Page[], items: readonly T[], work: (page: Page, item: T) => Promise<void>) => {
  const waiting = [...items];
  await Promise.all(
    pages.map(async (page) => {
      for (let item = waiting.shift(); item !== undefined; item = waiting.shift()) await work(page, item);
    }),
  );
};

/** Reads the open page in the browser. Runs there, so it uses only the DOM. */
const readPage = () => {
  const firstParagraph = [...document.querySelectorAll('main p')].find((paragraph) => paragraph.textContent?.trim());
  const summary = document.querySelector('[data-summary]') ?? firstParagraph;
  const styleRules = [...document.styleSheets].filter((sheet) => sheet.ownerNode instanceof HTMLStyleElement).flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText));

  return {
    title: document.title,
    summary: summary?.textContent?.trim() ?? '',
    rootHtml: document.getElementById('root')?.innerHTML ?? '',
    css: styleRules.join('\n'),
    stylesheets: [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((link) => link.getAttribute('href') ?? ''),
    links: [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((link) => link.origin === location.origin).map((link) => link.pathname),
  };
};

const template = await readFile(resolve(OUT_DIR, 'index.html'), 'utf8');
const server = await preview();
const browser = await chromium.launch();
const snapshots: PageSnapshot[] = [];

try {
  const appUrl = server.resolvedUrls?.local[0];
  if (!appUrl) throw new Error('prerender: vite preview has no local address');

  const { origin } = new URL(appUrl);
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: VIEWPORT, colorScheme: 'light' });
  // Only the app itself loads, so analytics sees no visits.
  await context.route('**/*', (route) => (route.request().url().startsWith(origin) ? route.continue() : route.abort()));
  const pages = await Promise.all(Array.from({ length: PARALLEL_PAGES }, () => context.newPage()));

  const seen = new Set<string>();
  /** Opens one route, saves its snapshot and adds each new route it links to, with the route that linked it, to found. */
  const visit = async (page: Page, [route, linkedFrom]: readonly [string, string], found: Map<string, string>) => {
    await page.goto(`${appUrl}${route}`);
    await page.waitForFunction(() => document.querySelector('main') && !document.querySelector('[aria-label="Loading"]'));

    const { links, ...snapshot } = await page.evaluate(readPage);
    if (FAILED_TITLE.test(snapshot.title)) throw new Error(`prerender /${route}, linked from /${linkedFrom}: ${snapshot.title}`);

    const shownRoute = routeOf(new URL(page.url()).pathname);
    // A short address replaces itself with its first view, which is saved under its own address.
    if (shownRoute === route) snapshots.push({ route, ...snapshot, stylesheets: snapshot.stylesheets.filter((href) => !template.includes(href)) });

    for (const path of [page.url(), ...links].map((address) => new URL(address, origin).pathname)) {
      const linked = routeOf(path);
      if (linked !== undefined && !seen.has(linked)) found.set(linked, route);
    }
  };

  // Breadth first: each round opens the pages the last round linked to.
  for (let round = new Map([['', '']]); round.size > 0; ) {
    round.forEach((_, route) => seen.add(route));
    const found = new Map<string, string>();
    await inParallel(pages, [...round], (page, entry) => visit(page, entry, found));
    round = found;
  }
} finally {
  await browser.close();
  await server.close();
}

const routes = snapshots.map(({ route }) => route).toSorted();
for (const snapshot of snapshots) {
  const file = resolve(OUT_DIR, routeFile(snapshot.route));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, pageHtml(template, snapshot));
}
await writeFile(resolve(OUT_DIR, 'sitemap.xml'), sitemapXml(routes));

console.log(`prerender: ${routes.length} pages and sitemap.xml`);
