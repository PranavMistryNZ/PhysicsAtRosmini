// Screenshots one page of a running app in light and dark at desktop and phone size.
// Usage: node shoot.mjs <repo root> <page url> <output folder>
// Blocks every site except localhost (analytics included), in the browser and on each context,
// and prints console errors, failed requests and sideways scroll.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [repoRoot, pageUrl, outDir] = process.argv.slice(2);
if (!repoRoot || !pageUrl || !outDir) throw new Error('usage: node shoot.mjs <repo root> <page url> <output folder>');

const { chromium, expect } = createRequire(join(repoRoot, 'package.json'))('@playwright/test');
const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const schemes = ['light', 'dark'];
const localHosts = new Set(['localhost', '127.0.0.1']);
const blockOtherHosts = '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1';
const LOAD_TIMEOUT_MS = 10_000;

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ args: [blockOtherHosts] });

try {
  for (const [sizeName, viewport] of Object.entries(sizes)) {
    for (const colorScheme of schemes) {
      const label = `${sizeName}-${colorScheme}`;
      const context = await browser.newContext({ viewport, colorScheme, serviceWorkers: 'block' });

      await context.route((url) => !localHosts.has(url.hostname), (route) => {
        console.log(`[${label}] blocked ${route.request().url()}`);
        return route.abort();
      });
      context.on('console', (message) => message.type() === 'error' && console.log(`[${label}] console.error: ${message.text()}`));
      context.on('weberror', (error) => console.log(`[${label}] page error: ${error.error().message}`));
      context.on('requestfailed', (request) => console.log(`[${label}] request failed: ${request.url()}`));

      const page = await context.newPage();
      await page.goto(pageUrl);

      // Views load lazily: wait for the heading and for every progress indicator to go.
      const loaded = async () => {
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
        await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: LOAD_TIMEOUT_MS });
      };
      await loaded().catch((error) => {
        throw new Error(`[${label}] ${pageUrl} never showed a heading with no progress indicator`, { cause: error });
      });

      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      const path = join(outDir, `${label}.png`);
      await page.screenshot({ path, fullPage: true });
      console.log(`[${label}] ${path} sideways scroll: ${scrollWidth > clientWidth}`);

      await context.close();
    }
  }
} finally {
  await browser.close();
}
