import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

const CONE_VIEW = './y13/mechanics/circ/cone';
const PROJECTOR = { width: 1280, height: 720 };
const FULL_HD = { width: 1920, height: 1080 };
/** The header is the part above the tabs: the top bar, logo, title and theme switch. */
const MAX_COMPACT_HEADER_HEIGHT_PX = 80;
const MIN_FULL_HEADER_HEIGHT_PX = 120;

const openConeView = async (page: Page) => {
  await page.goto(CONE_VIEW);
  await expect(page.getByRole('main').getByRole('progressbar', { name: 'Loading' })).toHaveCount(0);
  await expect(page.getByRole('img', { name: /horizontal circle/i })).toBeVisible();
};

const headerHeight = async (page: Page) => (await page.getByRole('banner').boundingBox())?.height ?? 0;

test.describe('on a 1280 by 720 projector', () => {
  test.use({ viewport: PROJECTOR });

  test('the header is compact and the first simulation starts in the top half', async ({ page }) => {
    await openConeView(page);

    expect(await headerHeight(page)).toBeLessThanOrEqual(MAX_COMPACT_HEADER_HEIGHT_PX);
    const canvasTop = (await page.getByRole('img', { name: /horizontal circle/i }).boundingBox())?.y ?? Infinity;
    expect(canvasTop).toBeLessThan(PROJECTOR.height / 2);
  });

  test('the search icon opens the search field', async ({ page }) => {
    await openConeView(page);

    await page.getByRole('button', { name: 'Open search' }).click();

    await expect(page.getByRole('searchbox', { name: 'Search this lab' })).toBeFocused();
  });

  test('the simulation and its controls go full screen and come back', async ({ page }) => {
    await openConeView(page);
    const canvas = page.getByRole('img', { name: /horizontal circle/i });

    await page.getByRole('button', { name: 'Full screen' }).click();
    await expect(page.getByRole('button', { name: 'Exit full screen' })).toBeVisible();
    await expect(page.getByText('String length, L')).toBeInViewport();
    const box = await canvas.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThan(PROJECTOR.height / 3);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
  });
});

test.describe('on a 1920 by 1080 screen', () => {
  test.use({ viewport: FULL_HD });

  test('the full header shows and search is a field', async ({ page }) => {
    await openConeView(page);

    expect(await headerHeight(page)).toBeGreaterThanOrEqual(MIN_FULL_HEADER_HEIGHT_PX);
    await expect(page.getByRole('searchbox', { name: 'Search this lab' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open search' })).toBeHidden();
  });
});
