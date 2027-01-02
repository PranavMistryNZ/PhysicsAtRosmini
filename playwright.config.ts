import { defineConfig, devices } from '@playwright/test';

/** Set E2E_PORT when another server is already using the usual port. */
const PORT = Number(process.env.E2E_PORT ?? 4173);
const BASE_PATH = '/PhysicsAtRosmini/';

export default defineConfig({
  testDir: 'e2e',
  // Lets CI shards split a spec file's tests between them, not only whole files.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}${BASE_PATH}`,
    trace: 'retain-on-failure',
    serviceWorkers: 'block',
    // Browser-level block: every host except localhost fails to resolve, whatever a context does or forgets.
    launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'] },
  },
  // Tests the production build in dist/, so run `npm run build` first. A server already on the port fails the run.
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE_PATH}`,
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
  ],
});
