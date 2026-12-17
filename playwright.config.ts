import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';

config();

const staffAuthFile = 'playwright/.auth/staff.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Local Puma on WSL spends about 25s inside each request (the app lives on
  // /mnt/c), and an unauthenticated `/` then redirects to sign-in, so one
  // navigation is two of those hops. One worker, because parallel tests queue
  // on that single server and blow the timeout.
  timeout: 1_200_000,
  // A click returns once navigation starts. This server often takes a couple of
  // minutes to send the next document, so assertions have to wait for it.
  expect: { timeout: 300_000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.TEST_SUITE === 'e2e' ? 2 : 0,
  reporter: [
    ['html', { open: 'never', outputFolder: process.env.PLAYWRIGHT_HTML_REPORT ?? 'playwright-report' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    // Uncomment and adjust if the app uses a non-standard test-id attribute:
    // testIdAttribute: 'data-qa',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: staffAuthFile },
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts/,
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: staffAuthFile },
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: staffAuthFile },
      dependencies: ['setup'],
      testIgnore: /auth\.setup\.ts/,
    },
  ],
  // webServer: {
  //   command: 'npm run dev:app',
  //   url: process.env.BASE_URL,
  //   reuseExistingServer: !process.env.CI,
  // },
});
