import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';

config();

const staffAuthFile = 'playwright/.auth/staff.json';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // One worker, because both apps are a single local Puma and parallel tests
  // queue on it.
  timeout: 1_200_000,
  // A click returns once navigation starts, so the assertion waits for the
  // next document. With reloading off that is a few seconds, not minutes.
  expect: { timeout: 30_000 },
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.TEST_SUITE === 'e2e' ? 2 : 0,
  reporter: [
    ['html', { open: 'never', outputFolder: process.env.PLAYWRIGHT_HTML_REPORT ?? 'playwright-report' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'retain-on-failure',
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
      testIgnore: [/auth\.setup\.ts/, /staff-app-down\.spec\.ts/],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: staffAuthFile },
      dependencies: ['setup'],
      testMatch: /public[\\/].*\.spec\.ts/,
      testIgnore: /staff-app-down\.spec\.ts/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: staffAuthFile },
      dependencies: ['setup'],
      testMatch: /public[\\/].*\.spec\.ts/,
      testIgnore: /staff-app-down\.spec\.ts/,
    },
    {
      name: 'staff-down',
      use: { ...devices['Desktop Chrome'], storageState: staffAuthFile },
      dependencies: ['chromium', 'firefox', 'webkit'],
      testMatch: /staff-app-down\.spec\.ts/,
    },
  ],
  // webServer: {
  //   command: 'npm run dev:app',
  //   url: process.env.BASE_URL,
  //   reuseExistingServer: !process.env.CI,
  // },
});
