import { expect, test } from './fixtures';

test.use({ serviceWorkers: 'allow' });

const OFFLINE_VIEWS = [
  { path: 'y13/mechanics/trans/intro', heading: 'Momentum and the centre of mass' },
  { path: 'y13/mechanics/map/worksheet', heading: /Worksheets/ },
];

test('a visited site opens lab views and worksheets with no network', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);

  for (const { path, heading } of OFFLINE_VIEWS) {
    await page.goto(path);

    await expect(page.getByRole('main').getByRole('heading', { name: heading }).first()).toBeVisible();
  }
});
