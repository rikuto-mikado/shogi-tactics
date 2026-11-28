import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4329' },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  webServer: {
    // Production-like build (fonts, search index) that also includes draft/review entries
    // and the test-only fixture entries (tests/fixtures/README.md).
    command:
      'pnpm fonts:fetch && SHOW_UNPUBLISHED=1 ST_FIXTURES=1 pnpm exec astro build && pnpm fonts:subset && pnpm exec pagefind --site dist && pnpm exec astro preview --port 4329 --ignore-lock',
    port: 4329,
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-360',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 740 }, hasTouch: true },
    },
  ],
});
