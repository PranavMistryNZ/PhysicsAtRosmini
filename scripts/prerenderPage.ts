export const SITE_URL = 'https://pranavmistrynz.github.io/PhysicsAtRosmini/';

const BASE_PATH = new URL(SITE_URL).pathname;
const SITE_NAME = 'Physics@Rosmini';
/** Search results cut a longer description. */
const DESCRIPTION_MAX_LENGTH = 160;
const ELLIPSIS = '...';
const EMPTY_ROOT = '<div id="root"></div>';
const TITLE_TAG = /<title>[^<]*<\/title>/;
const TRAILING_SLASH = /\/$/;
const FILE_NAME = /\.[a-z0-9]+$/i;

/** What the prerender keeps from one page of the running app. */
export type PageSnapshot = {
  /** The address without the base path, for example 'y13/waves/em/intro'. The home page is ''. */
  readonly route: string;
  readonly title: string;
  /** The line saying what the page covers. */
  readonly summary: string;
  readonly rootHtml: string;
  /** Every rule the app added in style tags, which MUI fills through the CSSOM, so outerHTML misses them. */
  readonly css: string;
  /** Stylesheet links the app added after the first load, such as a lazy view's CSS. */
  readonly stylesheets: readonly string[];
};

const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const shortened = (text: string) => (text.length <= DESCRIPTION_MAX_LENGTH ? text : `${text.slice(0, DESCRIPTION_MAX_LENGTH - ELLIPSIS.length).trimEnd()}${ELLIPSIS}`);

export const pageUrl = (route: string) => `${SITE_URL}${route}`;

/** GitHub Pages answers '/y13/waves/em/intro' with 'y13/waves/em/intro.html', status 200 and no redirect. */
export const routeFile = (route: string) => (route === '' ? 'index.html' : `${route}.html`);

/** The route of an address path, or undefined when it is outside the app or names a file. */
export const routeOf = (pathname: string) => {
  if (!pathname.startsWith(BASE_PATH) || FILE_NAME.test(pathname)) return undefined;

  return pathname.slice(BASE_PATH.length).replace(TRAILING_SLASH, '');
};

/**
 * The built index.html with the page's text and styles in it, so search engines read it without running the app.
 * Tags marked data-prerendered describe this page only; main.tsx removes them before the app starts.
 */
export const pageHtml = (template: string, page: PageSnapshot) => {
  if (!template.includes(EMPTY_ROOT) || !TITLE_TAG.test(template)) throw new Error('prerender: dist/index.html needs a <title> and an empty #root');

  const url = escapeHtml(pageUrl(page.route));
  const title = escapeHtml(page.title);
  // A page with no text paragraph, such as a worked solution, is described by its title.
  const description = escapeHtml(shortened(page.summary || page.title));
  const meta = (property: string, content: string) => `<meta data-prerendered property="${property}" content="${content}" />`;
  const head = [
    `<title data-prerendered>${title}</title>`,
    `<meta data-prerendered name="description" content="${description}" />`,
    `<link data-prerendered rel="canonical" href="${url}" />`,
    meta('og:type', 'website'),
    meta('og:site_name', SITE_NAME),
    meta('og:locale', 'en_NZ'),
    meta('og:title', title),
    meta('og:description', description),
    meta('og:url', url),
    meta('og:image', `${SITE_URL}icon-512.png`),
    ...page.stylesheets.map((href) => `<link rel="stylesheet" href="${escapeHtml(href)}" />`),
    `<style>${page.css}</style>`,
  ].join('\n    ');

  // Replacer functions, so a '$' in the page is not read as a replacement pattern.
  return template.replace(TITLE_TAG, () => head).replace(EMPTY_ROOT, () => `<div id="root">${page.rootHtml}</div>`);
};

export const sitemapXml = (routes: readonly string[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...routes.map((route) => `  <url><loc>${escapeHtml(pageUrl(route))}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
