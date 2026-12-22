// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { completeIncomeReject, reachWaitingEvidence } from '@support/staff/paper/completeApplication';
import { completePartPayment } from '@support/staff/completePartPayment';
import {
  answerPaperEvidenceIfAsked,
  paperEvidenceBlocked,
  reachDeclaration,
  signAsApplicant,
  startPaperApplication,
  submitFeeStatus,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, dwpBenefitNoNi, partPaymentFee, partPaymentIncome } from '@support/testData';

test.describe('Search and application lists', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('A blank search shows an error', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('');

    await expect(page.getByText('Enter a search term')).toBeVisible();
  });

  test('An unknown reference shows no results', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('ZZZ-NO-SUCH-REF');

    await expect(page.getByText('No results found')).toBeVisible();
  });

  test('A processed application can be found and opened', async ({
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
  }) => {
    await reachDeclaration(
      {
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
      },
      '5000',
    );
    await signAsApplicant({ declarationPage });
    await summaryPage.complete();
    const reference = (await confirmationPage.reference().innerText()).trim();

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();

    await processedApplicationsPage.goto();
    await expect(processedApplicationsPage.heading()).toHaveText('Processed applications');
    await expect(page.getByRole('columnheader', { name: 'Reference' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Applicant' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Top of page' })).toBeVisible();
  });

  test('Deleted applications list opens', async ({ deletedApplicationsPage }) => {
    await deletedApplicationsPage.goto();
    await expect(deletedApplicationsPage.heading()).toHaveText('Deleted applications');
  });

  test('Waiting for evidence list opens', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page).toHaveURL(/\/evidence_checks/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for evidence');
  });

  test('Search results show the processed application columns', async ({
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

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Reference' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'First name' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Last name' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Case number' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Fee' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();
  });

  test('A processed application detail shows the name and outcome', async ({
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

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await expect(page).toHaveURL(/\/processed_applications\/\d+/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Processed application');
    await expect(page.getByText(`${alexTaylor.firstName} ${alexTaylor.lastName}`)).toBeVisible();
    await expect(page.getByText(/Not eligible for help with fees/)).toBeVisible();
  });

  test('Delete requires a description and then removes the application', async ({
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

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await processedApplicationsPage.openDelete();
    await processedApplicationsPage.chooseDeleteReason('Other error made by office processing application');
    await processedApplicationsPage.deleteApplication();
    await expect(page.getByText('Enter the description')).toBeVisible();

    await processedApplicationsPage.fillDeleteDescription('Reason');
    await processedApplicationsPage.deleteApplication();
    await expect(page.getByText('The application has been deleted')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processed applications');

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();

    await deletedApplicationsPage.goto();
    await deletedApplicationsPage.open(reference);
    await expect(page).toHaveURL(/\/deleted_applications\/\d+/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Deleted application');
    await expect(page.getByText(/Reason for deletion/)).toBeVisible();
  });

  test('Waiting for evidence and part-payment references can be searched', async ({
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
    await homePage.goto();
    await homePage.searchForApplication(evidenceReference);
    await expect(page.getByRole('link', { name: evidenceReference }).first()).toBeVisible();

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

    await homePage.goto();
    await homePage.searchForApplication(partReference);
    await expect(page.getByRole('link', { name: partReference }).first()).toBeVisible();
  });

  test('Processed and deleted lists paginate when more than one page exists', async ({
    page,
    processedApplicationsPage,
    deletedApplicationsPage,
  }) => {
    await processedApplicationsPage.goto();
    await expect(page.getByText(/Page \d+ of \d+/).first()).toBeVisible();
    const processedNext = page.getByRole('link', { name: 'Next page' }).first();
    if ((await processedNext.count()) > 0) {
      await processedNext.click();
      await page.getByRole('link', { name: 'Previous page' }).first().click();
      await expect(page.getByText(/Page 1 of \d+/).first()).toBeVisible();
    }

    await deletedApplicationsPage.goto();
    await expect(deletedApplicationsPage.heading()).toHaveText('Deleted applications');
    const deletedNext = page.getByRole('link', { name: 'Next page' }).first();
    if ((await deletedNext.count()) > 0) {
      await deletedNext.click();
      await page.getByRole('link', { name: 'Previous page' }).first().click();
    }
  });

  test('A completed part payment shows the paid amount and evidence income', async ({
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
    partPaymentPage,
    partPaymentAccuracyPage,
    partPaymentSummaryPage,
    partPaymentConfirmationPage,
    processedApplicationsPage,
  }) => {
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
    const reference = (await confirmationPage.reference().innerText()).trim();
    await completePartPayment(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage, partPaymentConfirmationPage },
      reference,
    );

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await expect(page.getByText(/The applicant has paid/)).toBeVisible();
    await expect(page.getByText('Total income')).toBeVisible();
    await expect(page.getByText('Income from evidence')).toBeVisible();
  });

  test('A failed-benefit application can be reprocessed when paper evidence is accepted', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
    summaryPage,
    confirmationPage,
    processedApplicationsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitNoNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'No');
    if (paperEvidenceBlocked(page)) {
      await expect(
        page.getByText('Processing benefit applications without paper evidence is not working at the moment'),
      ).toBeVisible();
      return;
    }
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    const reference = (await confirmationPage.reference().innerText()).trim();

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await page.getByText('Evidence Received').click();
    await page.getByRole('button', { name: 'Save and Continue' }).click();
    await expect(page.getByText('Select yes or no to confirm whether evidence has been received')).toBeVisible();

    await page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await page.getByRole('button', { name: 'Save and Continue' }).click();
    await expect(
      page.getByText('Evidence received - the application has been updated to a full remission'),
    ).toBeVisible();
    await expect(page.getByText(/Eligible for help with fees/)).toBeVisible();
  });
});
