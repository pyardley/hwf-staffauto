import { test, expect } from '@fixtures/fixtures';

/**
 * ST-1.1 — Anonymous visit redirects to sign-in
 * Plan: specs/staff/full-regression.md
 * Status: Already automated (`tests/staff/seed.spec.ts`)
 * Starting state: Browser not signed in.
 * Steps
 * 1. Navigate to `http://127.0.0.1:3001/`.
 * Expected: Browser redirects to `/users/sign_in`. Heading is Sign in.
 */
test('ST-1.1 unauthenticated visit redirects to sign in', { tag: ['@smoke'] }, async ({ browser }) => {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    baseURL: process.env.BASE_URL,
  });
  const page = await context.newPage();
  try {
    await page.goto('/');
    await expect(page).toHaveURL(/\/users\/sign_in$/);
  } finally {
    await context.close();
  }
});

test('homePage loads', { tag: ['@smoke'] }, async ({ page, homePage }) => {
  await homePage.goto();
  await expect(page).toHaveURL(homePage.path);
  await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
});
