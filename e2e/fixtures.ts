import { expect, test as base, type BrowserContext, type Page } from '@playwright/test';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

/** The production build loads these on purpose. They get an empty script, so no real analytics is sent. */
const ANALYTICS_DOMAINS = ['googletagmanager.com', 'google-analytics.com'];

const isAnalyticsHost = (hostname: string) => ANALYTICS_DOMAINS.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));

type Options = {
  /** Console errors a test expects, such as a deliberate 404. Anything else fails the test. */
  expectedConsoleErrors: RegExp[];
};

type Fixtures = {
  /** A page in a new context with the same protection, for a second visit. The context is closed after the test. */
  newVisit: Page;
};

/**
 * Sends nothing off localhost from any page of the context, popups included.
 * Returns a check that fails the test on another site's request, a page error or an unexpected console.error.
 * The config also blocks every host in the browser, so a context that skips this still cannot leave localhost.
 */
const protect = async (context: BrowserContext, expectedConsoleErrors: RegExp[]) => {
  const blockedUrls: string[] = [];
  const problems: string[] = [];

  await context.route(
    (url) => !LOCAL_HOSTS.has(url.hostname),
    (route) => {
      const { href, hostname } = new URL(route.request().url());
      if (isAnalyticsHost(hostname)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });

      blockedUrls.push(href);
      return route.abort();
    },
  );
  context.on('weberror', (error) => problems.push(`page error: ${error.error().message}`));
  context.on('console', (message) => {
    const text = message.text();
    const isExpected = expectedConsoleErrors.some((pattern) => pattern.test(text));
    if (message.type() === 'error' && !isExpected) problems.push(`console.error: ${text}`);
  });

  return () => {
    expect(blockedUrls, 'requests that tried to leave localhost').toEqual([]);
    expect(problems, 'uncaught errors').toEqual([]);
  };
};

export const test = base.extend<Options & Fixtures>({
  expectedConsoleErrors: [[], { option: true }],

  context: async ({ context, expectedConsoleErrors }, use) => {
    const check = await protect(context, expectedConsoleErrors);

    await use(context);

    check();
  },

  newVisit: async ({ browser, baseURL, viewport, colorScheme, serviceWorkers, expectedConsoleErrors }, use) => {
    const context = await browser.newContext({ baseURL, viewport, colorScheme, serviceWorkers });
    const check = await protect(context, expectedConsoleErrors);

    await use(await context.newPage());

    await context.close();
    check();
  },
});

export { expect };
