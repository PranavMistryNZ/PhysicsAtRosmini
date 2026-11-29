import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const MISSING_PAGE = 'no-such-page';
const THEME_MODE_KEY = 'physics-theme';

/** Set on the window so a full page load, which drops it, can be told apart from client-side navigation. */
const markPageLoad = (page: Page) => page.evaluate(() => Object.assign(window, { loadMarker: true }));
const isSamePageLoad = (page: Page) => page.evaluate(() => 'loadMarker' in window);

test('Home loads with a heading and a page title', async ({ page }) => {
  await page.goto('./');

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(/Physics@Rosmini/);
});

test('links change page without a full reload, and Back and Forward follow', async ({ page }) => {
  await page.goto(MISSING_PAGE);
  await markPageLoad(page);

  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(/\/PhysicsAtRosmini\/$/);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeHidden();

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/PhysicsAtRosmini\/$/);
  expect(await isSamePageLoad(page)).toBe(true);
});

test('an unknown address shows the not-found page with a way home', async ({ page }) => {
  await page.goto(MISSING_PAGE);

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toBeVisible();
});

test.describe('theme', () => {
  test.use({ colorScheme: 'light' });

  test('a dark choice lasts through reloads and navigation, and not into a new visit', async ({ page, browser }) => {
    await page.goto('./');
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    await page.evaluate((key) => sessionStorage.setItem(key, 'dark'), THEME_MODE_KEY);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.goto(MISSING_PAGE);
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);

    const newVisit = await browser.newContext({ colorScheme: 'light' });
    const freshPage = await newVisit.newPage();
    await freshPage.goto(page.url());
    await expect(freshPage.locator('html')).not.toHaveClass(/dark/);
    await newVisit.close();
  });

  test('the system dark setting is followed when nothing was chosen', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');

    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});

test('no page scrolls sideways', async ({ page }) => {
  for (const path of ['./', 'progress', 'teacher', MISSING_PAGE]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `width of ${path}`).toBeLessThanOrEqual(clientWidth);
  }
});
