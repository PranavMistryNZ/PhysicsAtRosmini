import { expect, test as base } from '@playwright/test';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);

/** The production build loads these on purpose. They get an empty script, so no real analytics is sent. */
const ANALYTICS_HOSTS = new Set(['www.googletagmanager.com', 'www.google-analytics.com', 'region1.google-analytics.com']);

type Options = {
  /** Console errors a test expects, such as a deliberate 404. Anything else fails the test. */
  expectedConsoleErrors: RegExp[];
};

/** `page` that sends nothing off localhost and fails the test on another site's request, a page error or an unexpected console.error. */
export const test = base.extend<Options>({
  expectedConsoleErrors: [[], { option: true }],

  page: async ({ page, expectedConsoleErrors }, use) => {
    const blockedUrls: string[] = [];
    const problems: string[] = [];

    await page.route(
      (url) => !LOCAL_HOSTS.has(url.hostname),
      (route) => {
        const { href, hostname } = new URL(route.request().url());
        if (ANALYTICS_HOSTS.has(hostname)) return route.fulfill({ status: 200, contentType: 'text/javascript', body: '' });

        blockedUrls.push(href);
        return route.abort();
      },
    );
    page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
    page.on('console', (message) => {
      const text = message.text();
      const isExpected = expectedConsoleErrors.some((pattern) => pattern.test(text));
      if (message.type() === 'error' && !isExpected) problems.push(`console.error: ${text}`);
    });

    await use(page);

    expect(blockedUrls, 'requests that tried to leave localhost').toEqual([]);
    expect(problems, 'uncaught errors').toEqual([]);
  },
});

export { expect };
