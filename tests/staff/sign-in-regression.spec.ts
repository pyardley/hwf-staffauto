// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { staffCredentials } from '@support/testData';
import { StaffNavigation } from '@components/StaffNavigation';

test.describe('Staff authentication regression', () => {
  test('Sign in with the wrong password shows an error', async ({ browser }) => {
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

  test('Sign in with blank fields shows an error', async ({ browser }) => {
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
  test('Home page shows the paper, online, and search sections', async ({ page, homePage }) => {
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

  test('Home page shows the DWP and HMRC checker banners', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(page.getByText('DWP checker', { exact: true })).toBeVisible();
    await expect(page.getByText('HMRC checker', { exact: true })).toBeVisible();
  });

  test('Sign out returns to sign in', async ({ page, homePage }) => {
    await homePage.goto();
    await new StaffNavigation(page).signOut();
    await expect(page).toHaveURL(/\/users\/sign_in/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/users\/sign_in/);
  });
});

test.describe('Staff password reset', () => {
  test('Password reset request sends a reset link', async ({ browser }) => {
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
