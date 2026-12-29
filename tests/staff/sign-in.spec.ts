import { test, expect } from '@fixtures/fixtures';
import { staffCredentials } from '@support/testData';

test.describe('staff sign in', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  /**
   * ST-1.2 — Sign in with valid staff credentials lands on the home page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in.spec.ts`)
   * Starting state: Sign-in page at `/users/sign_in`.
   * Steps
   * 1. Fill Email with the STAFF_EMAIL value.
   * 2. Fill Password with the STAFF_PASSWORD value.
   * 3. Press Sign in.
   * Expected: URL is `/`. Heading is Help with fees. Navigation includes Sign out. Home page shows Process a paper application (with Start now button), Process an online application (with Look up button), and Find an application search section.
   */
  test('ST-1.2 staff user can sign in', { tag: ['@smoke', '@e2e'] }, async ({ page, signInPage }) => {
    const { email, password } = staffCredentials();
    await signInPage.goto();
    await signInPage.signIn(email, password);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'Sign out' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  });
});
