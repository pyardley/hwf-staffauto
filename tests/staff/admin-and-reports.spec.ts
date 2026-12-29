
import { test, expect } from '@fixtures/fixtures';
import { StaffNavigation } from '@components/StaffNavigation';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { staffCredentials } from '@support/testData';

test.describe('Staff admin, reports, and guides', { tag: '@e2e' }, () => {
  // ST-8.4
  // ST-9.1
  // ST-10.1
  test('ST-8.4 A staff user can open their profile, guides, and feedback', async ({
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

  // ST-7.1

  // ST-7.2

  // ST-7.3

  // ST-7.4

  // ST-7.5

  // ST-7.6

  // ST-7.7

  test('ST-7.1 Letter template pages render', async ({ page, homePage }) => {
    await homePage.goto();
    await expect(page.getByRole('link', { name: 'Old scheme templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New scheme templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Appeals letter templates' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'LCEP letter templates' })).toBeVisible();

    await page.getByRole('link', { name: 'New scheme templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('New scheme letter templates');
    await expect(page.locator('#application-rejected-because-benefits-not-received-on-issue')).toBeVisible();
    await expect(page.locator('#application-rejected-because-benefits-not-received-refund')).toBeVisible();
    await expect(page.locator('#application-rejected-because-benefits-not-received-refund-representation')).toBeVisible();
    await expect(
      page.locator('#application-rejected-because-benefits-not-received-on-issue-representation'),
    ).toBeVisible();
    await expect(page.getByText('we cannot find a Department for Work and Pensions (DWP) record of you receiving').first()).toBeVisible();
    await expect(
      page.getByText('we cannot find a Department for Work and Pensions (DWP) record of the applicant receiving').first(),
    ).toBeVisible();
    await expect(page.getByText("We have received the applicant's refund Help with Fees application.").first()).toBeVisible();
    await expect(page.getByText('while DWP checker down')).toHaveCount(0);

    await page.getByRole('link', { name: 'Appeals letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Appeals letter templates');
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – On Issue Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – Refund Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – On Issue Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 HwF Appeal – Refund Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – On Issue Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – Refund Fee – Appeal Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – On Issue Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 HwF Appeal – Refund Fee – Appeal Upheld/ })).toBeVisible();
    await expect(page.getByText('You must review the letter templates carefully')).toBeVisible();

    await page.getByRole('link', { name: 'LCEP letter templates' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Exceptional Power');
    await expect(page.getByRole('heading', { level: 2, name: /Initial information letter advising about the LCEP/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 Request LCEP – Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 1 Request LCEP - Refused/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 Request LCEP – Upheld/ })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: /Stage 2 Request LCEP - Refused/ })).toBeVisible();
    await expect(page.getByText('You must review the letter templates carefully')).toBeVisible();
  });

  // ST-7.20

  test('ST-7.20 A staff user cannot open Management Information', async ({ page, homePage }) => {
    await homePage.goto();
    await page.goto('/reports');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
  });

  // ST-7.20

  test('ST-7.20 Management Information lists the finance reports', async ({ page, reportsPage, signInPage }) => {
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

  // ST-7.21

  test('ST-7.21 Finance aggregated report accepts a date range', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance aggregated report');
      await expect(page.getByLabel('Day').first()).toBeVisible();
      await fillReportDates(page);
      const downloadPromise = page.waitForEvent('download', { timeout: 120_000 });
      await page.getByRole('button', { name: 'Generate report' }).click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/^finance-report-.*\.csv$/);
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  // ST-7.22

  test('ST-7.22 Finance transactional report accepts a date range', async ({ page, signInPage }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_transactional_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance transactional report');
      await fillReportDates(page);
      await page.getByRole('button', { name: 'Generate report' }).click();
      await expect(
        page.getByText(
          'Finance transactional export in progress. You should receive an email with a download link in a few minutes. If not please contact technical support.',
        ),
      ).toBeVisible();
      await expect(page).toHaveURL(/\/reports\/?$/);
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });

  // ST-7.23

  // ST-7.24

  // ST-7.25

  // ST-8.3

  // ST-8.19

  // ST-8.25

  // ST-9.3

  // ST-10.3

  // ST-10.4

  test('ST-7.23 An admin can open reports, staff, and the banner pages', async ({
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
      await page.goto('/report/power_bi');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('PowerBI exports');
      await page.goto('/report/applications_by_court');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Applications by court');
      await page.goto('/report/hmrc');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('HMRC data purging history');
      await page.goto('/report/purge_audit');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal data purging history');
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

async function fillReportDates(page: import('@playwright/test').Page) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const days = page.getByLabel('Day');
  const months = page.getByLabel('Month');
  const years = page.getByLabel('Year');
  await days.nth(0).fill(String(yesterday.getDate()));
  await months.nth(0).fill(String(yesterday.getMonth() + 1));
  await years.nth(0).fill(String(yesterday.getFullYear()));
  await days.nth(1).fill(String(today.getDate()));
  await months.nth(1).fill(String(today.getMonth() + 1));
  await years.nth(1).fill(String(today.getFullYear()));
}
