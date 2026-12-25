import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const MISSING_PAGE = 'no-such-page';
/** The dark theme's primary colour, as the browser reports it. */
const DARK_PRIMARY = 'rgb(169, 155, 228)';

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

  test('a dark choice lasts through reloads and navigation, and not into a new visit', async ({ page, newVisit }) => {
    await page.goto('./');
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    await page.getByRole('switch', { name: 'Use dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.goto(MISSING_PAGE);
    await page.getByRole('link', { name: 'Home' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);

    await newVisit.goto(page.url());
    await expect(newVisit.locator('html')).not.toHaveClass(/dark/);
  });

  test('the system dark setting is followed when nothing was chosen', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('./');

    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('a dark page does not start out light', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript(() => {
      const changedColors: string[] = [];
      Object.assign(window, { changedColors });
      document.addEventListener('transitionrun', ({ propertyName }) => {
        if (propertyName.includes('color')) changedColors.push(propertyName);
      });
    });

    await page.goto('progress');
    await expect(page.getByRole('button', { name: 'Load a file' })).toHaveCSS('color', DARK_PRIMARY);

    expect(await page.evaluate(() => Reflect.get(window, 'changedColors'))).toEqual([]);
  });
});

test('the keyboard can open the file picker for a progress code', async ({ page }) => {
  await page.goto('progress');
  await page.getByRole('button', { name: 'Load a file' }).focus();

  const fileChooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Enter');
  expect((await fileChooser).isMultiple()).toBe(false);
});

test('no page scrolls sideways', async ({ page }) => {
  for (const path of ['./', 'progress', 'teacher', 'calculator', MISSING_PAGE]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `width of ${path}`).toBeLessThanOrEqual(clientWidth);
  }
});

test('the calculator button opens the dialog and calculates 1+2=3', async ({ page }) => {
  await page.goto('./');

  await page.getByRole('button', { name: 'Open calculator' }).click();
  const dialog = page.getByRole('dialog', { name: 'Calculator' });
  await expect(dialog).toBeVisible();

  await dialog.getByRole('button', { name: '1', exact: true }).click();
  await dialog.getByRole('button', { name: 'add' }).click();
  await dialog.getByRole('button', { name: '2', exact: true }).click();
  await dialog.getByRole('button', { name: 'equals' }).click();

  await expect(dialog.getByRole('status', { name: 'Result' })).toHaveText('3');
});
