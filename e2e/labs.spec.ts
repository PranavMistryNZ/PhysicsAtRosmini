import type { Locator, Page } from '@playwright/test';
import { labPath, labs, type LabMeta } from '../src/labs/catalog';
import { expect, test } from './fixtures';

const LAB_TIMEOUT_MS = 240_000;
const CLICK_TIMEOUT_MS = 2_000;
const NOT_FULL_SCREEN = ':not([aria-label="Full screen"])';

/** Labs with so many views and controls that trying them all needs more time. */
const LARGE_LAB_TIMEOUT_MS: Readonly<Record<string, number>> = { '/y12/mechanics': 480_000 };

const openView = async (page: Page, path: string) => {
  await page.goto(path);

  const main = page.getByRole('main');
  await expect(main.getByRole('progressbar', { name: 'Loading' })).toHaveCount(0);
  await expect(main.getByRole('heading').first()).toBeVisible();

  return main;
};

const linksIn = (page: Page, navigation: RegExp) =>
  page
    .getByRole('navigation', { name: navigation })
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

/** The address of every view, found by following the topic links and tabs. */
const viewsOf = async (page: Page, lab: LabMeta) => {
  await openView(page, `.${labPath(lab)}`);

  const views: string[] = [];
  for (const topic of await linksIn(page, / topics$/)) {
    await openView(page, topic);
    views.push(...(await linksIn(page, / views$/)));
  }
  expect(views).not.toEqual([]);

  return views;
};

const moveSlider = async (slider: Locator) => {
  const before = await slider.inputValue();
  await slider.press('End');
  if ((await slider.inputValue()) === before) await slider.press('Home');

  expect(await slider.inputValue(), 'a moved slider').not.toBe(before);
};

/** Opens the collapsed parts, moves every slider and presses every button. The fixture fails the test on any error. */
const tryControls = async (main: Locator) => {
  for (const collapsed of await main.locator('summary').all()) {
    if (await collapsed.isVisible()) await collapsed.click({ timeout: CLICK_TIMEOUT_MS });
  }

  for (const slider of await main.getByRole('slider').all()) {
    if ((await slider.isVisible()) && (await slider.isEnabled())) await moveSlider(slider);
  }

  // Pressing a button can add or remove others, so each one is looked up again.
  // Full screen would cover every later button; projector.spec.ts tests it.
  const buttons = main.getByRole('button').and(main.locator(NOT_FULL_SCREEN));
  for (let index = 0; index < (await buttons.count()); index++) {
    const button = buttons.nth(index);
    if ((await button.isVisible()) && (await button.isEnabled())) await button.click({ timeout: CLICK_TIMEOUT_MS });
  }
};

for (const lab of labs.filter(({ load }) => load)) {
  test.describe(labPath(lab), () => {
    test.describe.configure({ timeout: LARGE_LAB_TIMEOUT_MS[labPath(lab)] ?? LAB_TIMEOUT_MS });

    test('every view opens and its controls work', async ({ page }) => {
      for (const view of await viewsOf(page, lab)) {
        await test.step(view, async () => tryControls(await openView(page, view)));
      }
    });

    test('no view scrolls sideways', async ({ page }) => {
      const tooWide: string[] = [];
      for (const view of await viewsOf(page, lab)) {
        await openView(page, view);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) tooWide.push(`${view}: ${overflow}px`);
      }

      expect(tooWide).toEqual([]);
    });
  });
}
