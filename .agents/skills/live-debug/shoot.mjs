// Screenshots one page of a running app in light and dark at desktop and phone size.
// Usage: node shoot.mjs <repo root> <page url> <output folder>
// Blocks every request to another site (analytics included) and prints console errors, failed requests and sideways scroll.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [repoRoot, pageUrl, outDir] = process.argv.slice(2);
if (!repoRoot || !pageUrl || !outDir) throw new Error('usage: node shoot.mjs <repo root> <page url> <output folder>');

const { chromium } = createRequire(join(repoRoot, 'package.json'))('@playwright/test');
const sizes = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
const schemes = ['light', 'dark'];
const localHosts = new Set(['localhost', '127.0.0.1']);

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();

for (const [sizeName, viewport] of Object.entries(sizes)) {
  for (const colorScheme of schemes) {
    const label = `${sizeName}-${colorScheme}`;
    const context = await browser.newContext({ viewport, colorScheme });
    const page = await context.newPage();

    await page.route((url) => !localHosts.has(url.hostname), (route) => {
      console.log(`[${label}] blocked ${route.request().url()}`);
      return route.abort();
    });
    page.on('console', (message) => message.type() === 'error' && console.log(`[${label}] console.error: ${message.text()}`));
    page.on('pageerror', (error) => console.log(`[${label}] page error: ${error.message}`));
    page.on('requestfailed', (request) => console.log(`[${label}] request failed: ${request.url()}`));

    await page.goto(pageUrl);
    await page.waitForLoadState('load');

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

await browser.close();
