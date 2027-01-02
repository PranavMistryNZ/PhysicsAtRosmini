import { describe, expect, test } from 'vitest';
import { pageHtml, routeFile, routeOf, sitemapXml, SITE_URL, type PageSnapshot } from './prerenderPage';

const TEMPLATE = '<html lang="en-NZ"><head><title>Physics@Rosmini</title><link rel="stylesheet" href="/PhysicsAtRosmini/assets/index.css"></head><body><div id="root"></div></body></html>';

const page = (changes: Partial<PageSnapshot> = {}): PageSnapshot => ({
  route: 'y13/mechanics/circ/cone',
  title: 'Conical pendulum - Mechanical Systems - NCEA Level 3 Physics AS91524 - Physics@Rosmini',
  summary: 'A bob swinging in a horizontal circle.',
  rootHtml: '<main><p>Lesson text</p></main>',
  css: '.a { color: red; }',
  stylesheets: [],
  ...changes,
});

describe('pageHtml', () => {
  test('puts the page text inside #root, so it is in the HTML before any script runs', () => {
    expect(pageHtml(TEMPLATE, page())).toContain('<div id="root"><main><p>Lesson text</p></main></div>');
  });

  test('replaces the shared title with the page title, canonical address and description, marked for removal', () => {
    const html = pageHtml(TEMPLATE, page());

    expect(html).not.toContain('<title>Physics@Rosmini</title>');
    expect(html).toContain('<title data-prerendered>Conical pendulum - Mechanical Systems - NCEA Level 3 Physics AS91524 - Physics@Rosmini</title>');
    expect(html).toContain(`<link data-prerendered rel="canonical" href="${SITE_URL}y13/mechanics/circ/cone" />`);
    expect(html).toContain('<meta data-prerendered name="description" content="A bob swinging in a horizontal circle." />');
    expect(html).toContain('<meta data-prerendered property="og:title"');
  });

  test('keeps the styles the app added, so the saved page does not show unstyled', () => {
    const html = pageHtml(TEMPLATE, page({ stylesheets: ['/PhysicsAtRosmini/assets/view.css'] }));

    expect(html).toContain('<style>.a { color: red; }</style>');
    expect(html).toContain('<link rel="stylesheet" href="/PhysicsAtRosmini/assets/view.css" />');
  });

  test('escapes quotes and angle brackets in the title and description', () => {
    const html = pageHtml(TEMPLATE, page({ title: 'a < b', summary: 'say "hi"' }));

    expect(html).toContain('<title data-prerendered>a &lt; b</title>');
    expect(html).toContain('content="say &quot;hi&quot;"');
  });

  test('shortens a long description for search results', () => {
    const html = pageHtml(TEMPLATE, page({ summary: 'word '.repeat(60) }));
    const description = /name="description" content="([^"]*)"/.exec(html)?.[1] ?? '';

    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).toMatch(/\.\.\.$/);
  });

  test('describes a page with no summary by its title, so the description is never empty', () => {
    expect(pageHtml(TEMPLATE, page({ title: 'Worked solution', summary: '' }))).toContain('name="description" content="Worked solution"');
  });

  test('keeps dollar signs in the page as written', () => {
    expect(pageHtml(TEMPLATE, page({ rootHtml: '<p>$& costs $1</p>' }))).toContain('<p>$& costs $1</p>');
  });

  test('fails when the built index.html has no empty #root', () => {
    expect(() => pageHtml('<title>x</title><div id="app"></div>', page())).toThrow('empty #root');
  });
});

describe('routeOf', () => {
  test.for([
    ['/PhysicsAtRosmini/', ''],
    ['/PhysicsAtRosmini/y13/waves/em/intro', 'y13/waves/em/intro'],
    ['/PhysicsAtRosmini/progress/', 'progress'],
    ['/PhysicsAtRosmini/icon-512.png', undefined],
    ['/elsewhere/page', undefined],
  ] as const)('%s is route %s', ([pathname, route]) => {
    expect(routeOf(pathname)).toBe(route);
  });
});

test('routeFile saves the home page as index.html and other pages as their address plus .html', () => {
  expect([routeFile(''), routeFile('y13/waves/em/intro')]).toEqual(['index.html', 'y13/waves/em/intro.html']);
});

test('sitemapXml lists the full address of every page', () => {
  expect(sitemapXml(['', 'progress'])).toContain(`<url><loc>${SITE_URL}</loc></url>\n  <url><loc>${SITE_URL}progress</loc></url>`);
});
