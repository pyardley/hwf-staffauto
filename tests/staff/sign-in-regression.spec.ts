// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { staffCredentials } from '@support/testData';
import { StaffNavigation } from '@components/StaffNavigation';

test.describe('Staff authentication regression', () => {
  /**
   * ST-1.3 — Sign in with wrong password shows an error
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`)
   * Starting state: Sign-in page at `/users/sign_in`.
   * Steps
   * 1. Fill Email with the STAFF_EMAIL value.
   * 2. Fill Password with an incorrect value.
   * 3. Press Sign in.
   * Expected: Page stays on `/users/sign_in`. Error message reads "Invalid Email or password."
   */
  test('ST-1.3 Sign in with the wrong password shows an error', async ({ browser }) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
      baseURL: process.env.BASE_URL,
    });
    const page = await context.newPage();
    try {
      await page.goto('/users/sign_in');
      await page.getByLabel('Email').fill(staffCredentials().email);
      await page.getByLabel('Password').fill('not-the-password');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL(/\/users\/sign_in/);
      await expect(page.getByText('Invalid Email or password.')).toBeVisible();
    } finally {
      await context.close();
    }
  });

  /**
   * ST-1.4 — Sign in with blank fields shows an error
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`)
   * Starting state: Sign-in page at `/users/sign_in`.
   * Steps
   * 1. Leave both Email and Password blank.
   * 2. Press Sign in.
   * Expected: Page stays on sign-in. Error is shown.
   */
  test('ST-1.4 Sign in with blank fields shows an error', async ({ browser }) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
      baseURL: process.env.BASE_URL,
    });
    const page = await context.newPage();
    try {
      await page.goto('/users/sign_in');
      await page.getByRole('button', { name: 'Sign in' }).click();
      await expect(page).toHaveURL(/\/users\/sign_in/);
      await expect(page.getByText('Invalid email or password.')).toBeVisible();
    } finally {
      await context.close();
    }
  });
});

test.describe('Staff home regression', { tag: '@e2e' }, () => {
  /**
   * ST-1.7 — Home page shows all three main sections
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Navigate to `/`.
   * Expected: Page contains Process a paper application with a Start now button, Process an online application with a Look up field and button, and Find an application with a Search field and button. The completed-applications sidebar shows Processed applications, Deleted applications, Waiting for evidence, and Waiting for part-payment links.
   */
  test('ST-1.7 Home page shows the paper, online, and search sections', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(page.getByRole('heading', { name: 'Process a paper application' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Process an online application' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Look up' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Processed applications' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Deleted applications' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Waiting for evidence' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Waiting for part-payment' })).toBeVisible();
  });

  /**
   * ST-1.6 — Home page shows DWP and HMRC checker banners
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Navigate to `/`.
   * Expected: The page shows a DWP checker banner ("The link to DWP for benefit checks is working" or "You can't check an applicant's benefits") and an HMRC checker banner ("The link to HMRC for income checks is working"). Both banners are visible. Note: if either service is offline, the banner text changes accordingly; this scenario validates the banners are always rendered regardless of checker state.
   */
  test('ST-1.6 Home page shows the DWP and HMRC checker banners', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(page.getByText('DWP checker', { exact: true })).toBeVisible();
    await expect(page.getByText('HMRC checker', { exact: true })).toBeVisible();
  });

  /**
   * ST-1.5 — Sign out returns to sign-in
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Click Sign out in the navigation bar.
   * Expected: Browser lands on `/users/sign_in` (or `/`). The session is cleared; a direct navigation to `/` immediately redirects to sign-in again.
   */
  test('ST-1.5 Sign out returns to sign in', async ({ page, homePage }) => {
    await homePage.goto();
    await new StaffNavigation(page).signOut();
    await expect(page).toHaveURL(/\/users\/sign_in/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/users\/sign_in/);
  });
});

test.describe('Staff password reset', () => {
  /**
   * ST-1.8 — Password reset request sends a reset link
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/sign-in-regression.spec.ts`). The live button is Get new password.
   * Starting state: Sign-in page.
   * Steps
   * 1. Click Forgot your password?.
   * 2. Fill in a registered email address.
   * 3. Click Get new password.
   * Expected: Page shows "You will receive an email with instructions on how to reset your password in a few minutes."
   */
  test('ST-1.8 Password reset request sends a reset link', async ({ browser }) => {
    const context = await browser.newContext({
      storageState: { cookies: [], origins: [] },
      baseURL: process.env.BASE_URL,
    });
    const page = await context.newPage();
    try {
      await page.goto('/users/sign_in');
      await page.getByRole('link', { name: 'Forgot your password?' }).click();
      await page.getByLabel('Email').fill(staffCredentials().email);
      await page.getByRole('button', { name: 'Get new password' }).click();
      await expect(
        page.getByText('You will receive an email with instructions on how to reset your password in a few minutes.'),
      ).toBeVisible();
    } finally {
      await context.close();
    }
  });
});
