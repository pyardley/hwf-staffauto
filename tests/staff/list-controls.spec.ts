import { test, expect } from '@fixtures/fixtures';
import type { Page } from '@playwright/test';
import { completeIncomeReject, reachWaitingEvidence } from '@support/staff/paper/completeApplication';
import { applicationId, startPaperApplication, submitFeeStatus } from '@support/staff/paper/steps';
import { alexTaylor, dateParts, partPaymentFee, partPaymentIncome } from '@support/testData';

test.describe('Waiting lists, search, and drafts', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ST-6.19

  test('ST-6.19 Waiting lists can be filtered, sorted, and paged', async ({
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
    evidenceCheckPage,
    confirmationPage,
    evidenceWaitingListPage,
    partPaymentWaitingListPage,
  }) => {
    const evidenceReference = await reachWaitingEvidence(page, {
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
      evidenceCheckPage,
    });
    const evidenceJurisdiction = applicationDetailsPage.lastJurisdiction;

    await evidenceWaitingListPage.goto();
    await expect(evidenceWaitingListPage.heading()).toContainText('Waiting for evidence');
    await expect(page.getByRole('link', { name: evidenceReference })).toBeVisible();
    await expect(evidenceWaitingListPage.jurisdiction()).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Newest first' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Oldest first' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Then by' })).toBeVisible();

    await evidenceWaitingListPage.filterByName(evidenceJurisdiction);
    await expect(page.getByRole('link', { name: evidenceReference })).toBeVisible();

    await evidenceWaitingListPage.chooseOldestFirst();
    await evidenceWaitingListPage.chooseThenBy('form_name');
    await evidenceWaitingListPage.applySort();
    await expect(page).toHaveURL(/Ascending/);
    await expect(page).toHaveURL(/form_name/);

    await evidenceWaitingListPage.sortByColumn('Case number');
    await expect(page).toHaveURL(/case_number/);
    await evidenceWaitingListPage.sortByColumn('Court fee');
    await expect(page).toHaveURL(/court_fee/);

    await evidenceWaitingListPage.resetSort();
    await expect(page.getByRole('radio', { name: 'Newest first' })).toBeChecked();

    const evidencePages = await listPageCount(page);
    if (evidencePages < 2) {
      test.info().annotations.push({
        type: 'skip-reason',
        description: 'Waiting for evidence has only one page, so pagination was not checked',
      });
    } else {
      await page.getByRole('link', { name: 'Next page' }).first().click();
      await page.getByRole('link', { name: 'Previous page' }).first().click();
      await expect(page.getByText(/Page 1 of \d+/).first()).toBeVisible();
    }

    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(dateParts(new Date()));
    await feeStatusPage.next();
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard(partPaymentFee);
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillLastMonth(partPaymentIncome);
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    await evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
    const partReference = (await confirmationPage.reference().innerText()).trim();
    const partJurisdiction = applicationDetailsPage.lastJurisdiction;

    await partPaymentWaitingListPage.goto();
    await expect(partPaymentWaitingListPage.heading()).toContainText('Waiting for part-payments');
    await expect(page.getByRole('link', { name: partReference })).toBeVisible();
    await partPaymentWaitingListPage.filterByName(partJurisdiction);
    await expect(page.getByRole('link', { name: partReference })).toBeVisible();
    await partPaymentWaitingListPage.chooseOldestFirst();
    await partPaymentWaitingListPage.chooseThenBy('court_fee');
    await partPaymentWaitingListPage.applySort();
    await expect(page).toHaveURL(/court_fee/);
    await partPaymentWaitingListPage.resetSort();
    await expect(page.getByRole('radio', { name: 'Newest first' })).toBeChecked();
  });

  // ST-6.20

  test('ST-6.20 Processed and deleted lists filter by jurisdiction', async ({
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
    confirmationPage,
    processedApplicationsPage,
    deletedApplicationsPage,
  }) => {
    const reference = await completeIncomeReject({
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
      confirmationPage,
    });
    const jurisdiction = applicationDetailsPage.lastJurisdiction;

    await processedApplicationsPage.goto();
    await processedApplicationsPage.filterByName(jurisdiction);
    await expect(page.getByRole('link', { name: reference })).toBeVisible();

    await processedApplicationsPage.open(reference);
    await processedApplicationsPage.openDelete();
    await processedApplicationsPage.chooseDeleteReason('Other error made by office processing application');
    await processedApplicationsPage.fillDeleteDescription('List filter cleanup');
    await processedApplicationsPage.deleteApplication();

    await deletedApplicationsPage.goto();
    await deletedApplicationsPage.filterByName(jurisdiction);
    await expect(page.getByRole('link', { name: reference })).toBeVisible();
  });

  // ST-6.21

  test('ST-6.21 Search finds applications by name and case number and can sort results', async ({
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
    confirmationPage,
  }) => {
    const firstReference = await completeIncomeReject({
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
      confirmationPage,
    });
    const secondReference = await completeIncomeReject({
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
      confirmationPage,
    });

    await homePage.goto();
    await homePage.searchForApplication(alexTaylor.lastName);
    await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
    await expect(page.getByRole('link', { name: firstReference }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: secondReference }).first()).toBeVisible();

    await page.getByRole('link', { name: 'Last name' }).click();
    await expect(page).toHaveURL(/sort_by=last_name/);
    await expect(page.getByRole('link', { name: firstReference }).first()).toBeVisible();

    await homePage.goto();
    await homePage.searchForApplication('CASE123');
    await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
    await expect(page.getByRole('link', { name: firstReference }).first()).toBeVisible();
  });

  // ST-6.22

  test('ST-6.22 An in-progress draft can be resumed from Your last applications', async ({
    page,
    homePage,
    feeStatusPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    const id = applicationId(page);

    await homePage.goto();
    await expect(homePage.lastApplications()).toBeVisible();
    await homePage.openDraft(id);
    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(feeStatusPage.heading()).toHaveText('Date received and fee status');
  });
});

async function listPageCount(page: Page) {
  const pager = page.getByText(/Page \d+ of \d+/);
  if ((await pager.count()) === 0) {
    return 1;
  }
  const text = await pager.first().innerText();
  const total = text.match(/Page \d+ of (\d+)/)?.[1];
  if (!total) {
    throw new Error(`No page count in "${text}"`);
  }
  return Number(total);
}
