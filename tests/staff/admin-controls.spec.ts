import { test, expect } from '@fixtures/fixtures';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { newThrowawayOfficeName, removeThrowawayOffice } from '@support/staff/throwawayOffice';
import {
  createThrowawayUser,
  newThrowawayUser,
  removeThrowawayUser,
  softDeleteThrowawayUser,
} from '@support/staff/throwawayUser';

test.describe('Staff admin controls and reports', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ST-8.26

  test('ST-8.26 Staff search and last-logged-in filters find a throwaway user', async ({
    page,
    signInPage,
    staffPage,
  }) => {
    const user = newThrowawayUser();
    await createThrowawayUser(user);
    await signInAsAdmin(page, signInPage);
    try {
      await staffPage.goto();
      await staffPage.openSearch();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Search staff');
      await staffPage.searchByName(user.name);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');
      const row = page.getByRole('row').filter({ hasText: user.email });
      await expect(row).toBeVisible();
      const officeName = (await row.getByRole('cell').nth(3).innerText()).trim();

      await staffPage.openSearch();
      await staffPage.searchByOffice(officeName);
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();

      await staffPage.filterActivity('inactive');
      await expect(page).toHaveURL(/activity=inactive/);
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();

      await staffPage.filterOffice(officeName);
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();

      await staffPage.filterActivity('active');
      await expect(page).toHaveURL(/activity=active/);
      await expect(page.getByRole('row').filter({ hasText: user.email })).toHaveCount(0);

      await staffPage.clearFilter();
      await expect(page).toHaveURL(/\/users\/?$/);
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
    }
  });

  // ST-8.27

  test('ST-8.27 A deleted throwaway user can be restored', async ({ page, signInPage, staffPage }) => {
    const user = newThrowawayUser();
    await createThrowawayUser(user);
    await softDeleteThrowawayUser(user.email);
    await signInAsAdmin(page, signInPage);
    try {
      await staffPage.goto();
      await staffPage.openDeletedStaff();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deleted staff');
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();
      await staffPage.restoreStaff(user.email);
      await page.goto('/users');
      await expect(page.getByRole('row').filter({ hasText: user.email })).toBeVisible();
      await page.goto('/users/deleted');
      await expect(page.getByRole('row').filter({ hasText: user.email })).toHaveCount(0);
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayUser(user.email);
    }
  });

  // ST-8.28

  test('ST-8.28 An office can be created and edited, and a blank name is rejected', async ({
    page,
    signInPage,
    officesPage,
  }) => {
    const name = newThrowawayOfficeName();
    const updatedName = `${name} updated`;
    await signInAsAdmin(page, signInPage);
    try {
      await officesPage.goto();
      await officesPage.addNewOffice();
      await officesPage.submit();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('New office');
      await expect(page.getByText('Enter the office name')).toBeVisible();

      await officesPage.fillName(name);
      await officesPage.submit();
      await expect(page.getByText('Office was successfully created')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Office details');
      await expect(page.getByText(name)).toBeVisible();

      await page.getByRole('link', { name: 'Change details' }).click();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Change office details');
      await expect(officesPage.jurisdictionsUnavailableNotice()).toBeVisible();
      await officesPage.fillName(updatedName);
      await officesPage.submit();
      await expect(page.getByText('Office was successfully updated')).toBeVisible();
      await expect(page.getByText(updatedName)).toBeVisible();
    } finally {
      await restoreStaffSession(page, signInPage);
      await removeThrowawayOffice(updatedName);
      await removeThrowawayOffice(name);
    }
  });

  // ST-8.29

  test('ST-8.29 DWP and HMRC banner overrides update home and sign-in', async ({
    page,
    browser,
    signInPage,
    dwpWarningPage,
    hmrcWarningPage,
  }) => {
    await signInAsAdmin(page, signInPage);
    let originalDwp: 'offline' | 'online' | 'default_checker' = 'default_checker';
    let originalHmrc: 'offline' | 'online' | 'default_checker' = 'default_checker';
    try {
      await dwpWarningPage.goto();
      originalDwp = await dwpWarningPage.selectedState();
      await dwpWarningPage.chooseState('offline');
      await dwpWarningPage.save();
      await expect(page.getByText('Your changes have been saved.')).toBeVisible();

      await hmrcWarningPage.goto();
      originalHmrc = await hmrcWarningPage.selectedState();
      await hmrcWarningPage.chooseState('offline');
      await hmrcWarningPage.save();
      await expect(page.getByText('Your changes have been saved.')).toBeVisible();

      await page.goto('/');
      await expect(page.getByText('You can’t check an applicant’s benefits. We’re investigating this issue.')).toBeVisible();
      await expect(
        page.getByText('There are problems with the HMRC checker at the moment. We’re investigating this issue. You can still process income based applications.'),
      ).toBeVisible();

      await expectAnonymousBanners(browser, {
        dwp: 'You can’t check an applicant’s benefits. We’re investigating this issue.',
        hmrc: 'There are problems with the HMRC checker at the moment. We’re investigating this issue. You can still process income based applications.',
      });

      await dwpWarningPage.goto();
      await dwpWarningPage.chooseState('online');
      await dwpWarningPage.save();
      await hmrcWarningPage.goto();
      await hmrcWarningPage.chooseState('online');
      await hmrcWarningPage.save();

      await page.goto('/');
      await expect(page.getByText('The link to DWP for benefit checks is working.')).toBeVisible();
      await expect(page.getByText('The link to HMRC for income checks is working.')).toBeVisible();
      await expectAnonymousBanners(browser, {
        dwp: 'The link to DWP for benefit checks is working.',
        hmrc: 'The link to HMRC for income checks is working.',
      });
    } finally {
      await dwpWarningPage.goto();
      await dwpWarningPage.chooseState(originalDwp);
      await dwpWarningPage.save();
      await hmrcWarningPage.goto();
      await hmrcWarningPage.chooseState(originalHmrc);
      await hmrcWarningPage.save();
      await restoreStaffSession(page, signInPage);
    }
  });

  // ST-7.29

  test('ST-7.29 Additional reports accept a range or show validation errors', async ({
    page,
    signInPage,
    reportsPage,
  }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await page.goto('/reports/finance_report');
      await reportsPage.generateReport();
      await expect(page.getByText('Please enter a start date')).toBeVisible();
      await expect(page.getByText('Please enter an end date')).toBeVisible();

      const today = new Date();
      const yesterday = daysAgo(1);
      await fillInvalidFinanceDates(page);
      await reportsPage.generateReport();
      await expect(page.getByText('Please enter a start date')).toBeVisible();
      await expect(page.getByText('Please enter an end date')).toBeVisible();

      await reportsPage.fillDateRange(today, yesterday);
      await reportsPage.generateReport();
      await expect(page.getByText(/must be greater than/)).toBeVisible();

      await page.goto('/reports/finance_transactional_report');
      await reportsPage.generateReport();
      await expect(page.getByText('Please enter a start date')).toBeVisible();
      await reportsPage.fillDateRange(yearsAgo(3), today);
      await reportsPage.generateReport();
      await expect(page.getByText("The date range can't be longer than 2 years")).toBeVisible();

      await page.goto('/report/raw_data');
      await reportsPage.generateReport();
      await expect(page.getByText('Please enter a start date')).toBeVisible();
      await page.getByLabel('All offices?').check();
      await reportsPage.fillDateRange(yesterday, today);
      await reportsPage.generateReport();
      await expect(
        page.getByText(
          'Raw data export in progress. You should receive an email with a download link in a few minutes. If not received, please contact technical support.',
        ),
      ).toBeVisible();

      await page.goto('/report/applications_by_court');
      await reportsPage.generateReport();
      await expect(page.getByText('Please enter a start date')).toBeVisible();
      await page.getByLabel('All offices?').check();
      await reportsPage.fillDateRange(yesterday, today);
      await reportsPage.generateReport();
      await expect(
        page.getByText(
          'Applications for all offices in progress. You should receive an email with a download link in a few minutes. If not please contact technical support.',
        ),
      ).toBeVisible();

      for (const extract of ['1', '2', '3'] as const) {
        await page.goto(`/report/power_bi/${extract}`);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(`PowerBI extract ${extractWord(extract)}`);
        await reportsPage.generateExtract();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('PowerBI exports');
        await expect(
          page.getByText(
            'PowerBI export in progress. You should receive an email with a download link in a few minutes. If not received, please contact technical support.',
          ),
        ).toBeVisible();
      }
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });
});

async function expectAnonymousBanners(
  browser: import('@playwright/test').Browser,
  messages: { dwp: string; hmrc: string },
) {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
    baseURL: process.env.BASE_URL,
  });
  const page = await context.newPage();
  try {
    await page.goto('/users/sign_in');
    await expect(page.getByText(messages.dwp)).toBeVisible();
    await expect(page.getByText(messages.hmrc)).toBeVisible();
  } finally {
    await context.close();
  }
}

async function fillInvalidFinanceDates(page: import('@playwright/test').Page) {
  const days = page.getByLabel('Day');
  const months = page.getByLabel('Month');
  const years = page.getByLabel('Year');
  await days.nth(0).fill('31');
  await months.nth(0).fill('2');
  await years.nth(0).fill('2026');
  await days.nth(1).fill('31');
  await months.nth(1).fill('2');
  await years.nth(1).fill('2026');
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

function yearsAgo(years: number) {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date;
}

function extractWord(extract: '1' | '2' | '3') {
  return { '1': 'one', '2': 'two', '3': 'three' }[extract];
}
