import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import { expectNoSeriousViolations } from '@support/accessibility';
import { restoreStaffSession, signInAsAdmin } from '@support/staff/adminSession';
import { reachSummary, startPaperApplication } from '@support/staff/paper/steps';

test.describe('Staff application accessibility', { tag: '@e2e' }, () => {
  test.describe('Sign in', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('The sign-in page has no serious accessibility violations', async ({ signInPage, page }) => {
      await signInPage.goto();
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
      await expectNoSeriousViolations(page);
    });
  });

  test('The home page has no serious accessibility violations', async ({ homePage, page }) => {
    await homePage.goto();
    await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('Paper application steps, including an error state and Check details, have no serious accessibility violations', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
    incomeKindPage,
    incomePage,
    declarationPage,
    summaryPage,
  }) => {
    await startPaperApplication(homePage);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Date received and fee status');
    await expectNoSeriousViolations(page);

    await feeStatusPage.next();
    await expect(page.getByRole('alert')).toBeVisible();
    await expectNoSeriousViolations(page);

    await reachSummary({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      childrenPage,
      incomeKindPage,
      incomePage,
      declarationPage,
    });
    await expect(summaryPage.heading()).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('Waiting for evidence, waiting for part-payments, and processed applications have no serious accessibility violations', async ({
    evidenceWaitingListPage,
    partPaymentWaitingListPage,
    processedApplicationsPage,
    page,
  }) => {
    await evidenceWaitingListPage.goto();
    await expect(evidenceWaitingListPage.heading()).toBeVisible();
    await expectNoSeriousViolations(page);

    await partPaymentWaitingListPage.goto();
    await expect(partPaymentWaitingListPage.heading()).toBeVisible();
    await expectNoSeriousViolations(page);

    await processedApplicationsPage.goto();
    await expect(processedApplicationsPage.heading()).toBeVisible();
    await expectNoSeriousViolations(page);
  });

  test('Admin reports and staff pages have no serious accessibility violations', async ({
    page,
    signInPage,
    reportsPage,
  }) => {
    await signInAsAdmin(page, signInPage);
    try {
      await reportsPage.goto();
      await expect(reportsPage.heading()).toHaveText('Management Information');
      await expectNoSeriousViolations(page);

      await page.goto('/reports/finance_report');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generate finance aggregated report');
      await expectNoSeriousViolations(page);

      await page.goto('/reports/graphs');
      await expect(page.getByRole('heading', { name: /R1$/ }).first()).toBeVisible();
      // The staff accessibility statement lists admin graphs as a non-Design-System component.
      await expectNoSeriousViolations(page, ['#chart', '.google-visualization', '[id*="chart"]']);

      await page.goto('/users');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Staff');
      await expectNoSeriousViolations(page);
    } finally {
      await restoreStaffSession(page, signInPage);
    }
  });
});
