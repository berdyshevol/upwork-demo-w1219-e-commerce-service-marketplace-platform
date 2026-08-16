import { defineConfig, devices } from '@playwright/test';

// Port 3000 is the pipeline default, but it can be occupied on a shared build
// box — in which case `reuseExistingServer` would silently point the whole
// suite at a foreign app. Overriding PORT starts (and tests) our own server.
const port = Number(process.env.PORT ?? 3000);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm dev --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // The shared-key AI fallback must stay OFF during tests so a run never
    // queues a job on the author's endpoint.
    env: { DEMO_LLM_URL: '' },
  },
});
