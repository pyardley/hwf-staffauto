// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { SignInPage } from '@pages/staff/SignInPage';
import { adminCredentials, staffCredentials } from '@support/testData';
import { Page } from '@playwright/test';

const staffAuthFile = 'playwright/.auth/staff.json';

test.describe('Staff admin, reports, and guides', { tag: '@e2e' }, () => {
  test('A staff user can open their profile, guides, and feedback', async ({
    page,
    homePage,
    guidePage,
    feedbackPage,
  }) => {
    await homePage.goto();
    const navigation = new StaffNavigation(page);
    await expect(navigation.viewProfileLink()).toBeVisible();
    await expect(navigation.viewStaffLink()).toHaveCount(0);
    await navigation.viewProfileLink().click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff details');
    await expect(page.getByText(staffCredentials().email)).toBeVisible();

    await guidePage.goto();
    await expect(guidePage.heading()).toHaveText('We have guidance');

    await feedbackPage.goto();
    await expect(feedbackPage.heading()).toHaveText('Your feedback');
  });

  test('Letter template pages render', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'New scheme templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('New scheme letter templates');

    await page.getByRole('link', { name: 'Appeals letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Appeals letter templates');

    await page.getByRole('link', { name: 'LCEP letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Exceptional Power');
  });

  test('A staff user cannot open Management Information', async ({ page, homePage }) => {
    await homePage.goto();
    await page.goto('/reports');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
  });

  test('Management Information lists the finance reports', async ({ page, reportsPage, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await reportsPage.goto();
      await expect(reportsPage.heading()).toHaveText('Management Information');
      await expect(reportsPage.page.getByRole('link', { name: 'Finance aggregated report' })).toBeVisible();
      await expect(reportsPage.page.getByRole('link', { name: 'Finance transactional report' })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  test('Finance aggregated report accepts a date range', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance aggregated report');
      await expect(page.getByLabel('Day').first()).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  test('An admin can open reports, staff, and the banner pages', async ({
    page,
    signInPage,
    reportsPage,
  }) => {
    const navigation = new StaffNavigation(page);
    await signInAsAdmin(page, signInPage);
    try {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
      await expect(navigation.viewStaffLink()).toBeVisible();
      await expect(navigation.viewOfficeLink()).toBeVisible();
      await expect(page.getByRole('link', { name: 'Generate reports' })).toBeVisible();

      await reportsPage.goto();
      await expect(reportsPage.page.getByRole('link', { name: 'Graphs' })).toBeVisible();
      await expect(reportsPage.page.getByRole('link', { name: 'Raw data extract' })).toBeVisible();

      await page.goto('/reports/graphs');
      await expect(page).toHaveURL(/\/reports\/graphs/);
      await expect(page.getByRole('heading', { name: /R1$/ }).first()).toBeVisible();
      await page.goto('/reports/public');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Public application stats');
      await page.goto('/report/raw_data');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Raw data extract');
      await page.goto('/users');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');

      await page.goto('/notifications/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Edit Notifications Message');
      await page.goto('/dwp_warnings/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose the DWP message');
      await page.goto('/hmrc_warnings/edit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Choose the HMRC message');
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });
});

async function signInAsAdmin(page: Page, signInPage: SignInPage) {
  await page.context().clearCookies();
  await signInPage.goto();
  const admin = adminCredentials();
  await signInPage.signIn(admin.email, admin.password);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
}

async function restoreStaffSession(page: Page, signInPage: SignInPage) {
  const navigation = new StaffNavigation(page);
  if (!page.url().includes('/users/sign_in')) {
    await navigation.signOut();
  }
  const staff = staffCredentials();
  await signInPage.signIn(staff.email, staff.password);
  await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  await page.context().storageState({ path: staffAuthFile });
}
