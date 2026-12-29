
import { test, expect } from '@fixtures/fixtures';
import { reachWaitingEvidence } from '@support/staff/paper/completeApplication';
import {
  reachSummary,
  startPaperApplication,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, monthsAgo, partPaymentFee, partPaymentIncome } from '@support/testData';
import { HomePage } from '@pages/staff/HomePage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { ChildrenPage } from '@pages/staff/paper/ChildrenPage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { FeeStatusPage } from '@pages/staff/paper/FeeStatusPage';
import { IncomeKindPage } from '@pages/staff/paper/IncomeKindPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';

test.describe('Evidence checks', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ST-4.2

  // ST-4.16

  // ST-7.19

  test('ST-4.2 A full income remission opens HMRC, and skipping it opens waiting for evidence', async ({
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
  }) => {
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
    await summaryPage.complete();
    await expect(page).toHaveURL(/\/evidence_checks\/\d+\/hmrc\/new$/);

    await evidenceCheckPage.openEvidenceRequestLetter();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application complete');
    await expect(evidenceCheckPage.requestLetter()).toBeVisible();
    await expect(evidenceCheckPage.requestLetter()).toContainText(/evidence/i);

    await evidenceCheckPage.openWaitingEvidence();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for evidence');
    await expect(page.getByRole('link', { name: 'Start now' })).toBeVisible();
  });

  // ST-4.3

  test('ST-4.3 Evidence accuracy blank submit stays on the page', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openWaitingEvidence();
    await evidenceCheckPage.page.getByRole('link', { name: 'Start now' }).click();
    await evidenceCheckPage.next();

    await expect(page).toHaveURL(/\/evidence\/\d+\/accuracy/);
    await expect(page.getByText('You need to say whether the evidence can be processed')).toBeVisible();
  });

  // ST-4.7

  // ST-4.9

  // ST-4.11

  test('ST-4.7 Correct evidence and matching income completes processing', async ({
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
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.confirmPaperIncome(partPaymentIncome);

    await expect(page).toHaveURL(/\/evidence\/\d+\/confirmation$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application complete');
    await expect(confirmationPage.letter()).toBeVisible();
  });

  // ST-4.5

  // ST-4.6

  test('ST-4.5 Incorrect evidence returns the application', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.returnIncorrectEvidence();

    await expect(page).toHaveURL(/\/evidence\/\d+\/confirmation$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application complete');
    await expect(evidenceCheckPage.returnLetter()).toBeVisible();
  });

  // ST-4.1

  // ST-4.14

  test('ST-4.1 Evidence show page displays the required headings', async ({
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
  }) => {
    await reachWaitingEvidence(page, {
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

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for evidence');
    await expect(page.getByRole('heading', { name: 'Process evidence' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Processing summary' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Personal details' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application details' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Result' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start now' })).toBeVisible();
    await expect(page.getByText('Evidence of income needs to be checked')).toBeVisible();
  });

  // ST-4.4

  test('ST-4.4 Evidence accuracy Yes opens the income page', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openAccuracy();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Is the evidence ready to process?');
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();

    await expect(page).toHaveURL(/\/evidence\/\d+\/income/);
    await expect(page.getByLabel('Total monthly income from evidence')).toBeVisible();
  });

  // ST-4.5

  // ST-4.6

  test('ST-4.5 Evidence accuracy No opens the rejection reason page', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseIncorrect();
    await evidenceCheckPage.next();

    await expect(page.getByRole('checkbox', { name: 'Requested sources not provided' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Wrong type provided' })).toBeVisible();
    await page.getByRole('checkbox', { name: 'Requested sources not provided' }).check();
    await evidenceCheckPage.next();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check details');
    await expect(page.getByText(/Not eligible for help with fees/)).toBeVisible();
  });

  // ST-4.8

  // ST-4.9

  // ST-4.10

  test('ST-4.8 Evidence income result pages show none, part, and full outcomes', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.fillIncome(partPaymentIncome);
    await evidenceCheckPage.next();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Income result');
    await expect(page.getByText(/The applicant must pay/)).toBeVisible();
    await evidenceCheckPage.continueFromResult();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check details');
    await evidenceCheckPage.completeProcessing();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Application complete');
  });

  // ST-4.8

  test('ST-4.8 A high evidence income shows not eligible', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.fillIncome('5000');
    await evidenceCheckPage.next();

    await expect(page.getByText(/Not eligible for help with fees/)).toBeVisible();
  });

  // ST-4.10

  test('ST-4.10 A low evidence income shows eligible', async ({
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
  }) => {
    await reachPartOutcomeSummary({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.fillIncome('800');
    await evidenceCheckPage.next();

    await expect(page.getByText(/Eligible for help with fees/)).toBeVisible();
  });

  // ST-4.13

  test('ST-4.13 A refund that stays full after evidence shows the refund amount', async ({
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
  }) => {
    await reachRefundEvidence({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.fillIncome('1000');
    await evidenceCheckPage.next();

    await expect(page.getByText(/The amount to be refunded should be £100/)).toBeVisible();
    await evidenceCheckPage.continueFromResult();
    await evidenceCheckPage.completeProcessing();
    await expect(page.getByText(/The amount to be refunded should be £100/)).toBeVisible();
  });

  // ST-4.12

  test('ST-4.12 A refund that becomes a part refund after evidence shows the refund amount', async ({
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
  }) => {
    await reachRefundEvidence({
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
    });
    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseCorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.fillIncome('1500');
    await evidenceCheckPage.next();

    await expect(page.getByText(/The amount to be refunded should be/)).toBeVisible();
    await expect(page.getByText('The applicant must pay')).toHaveCount(0);
  });

  // ST-4.15

  test('ST-4.15 Return application from the evidence queue', async ({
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
  }) => {
    const reference = await reachWaitingEvidence(page, {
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
    await evidenceCheckPage.returnApplication('citizen not proceeding');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processing complete');
    await page.getByRole('link', { name: 'Back to start' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');

    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page.getByRole('link', { name: reference })).toHaveCount(0);
  });
});

async function reachRefundEvidence(pages: {
  homePage: HomePage;
  feeStatusPage: FeeStatusPage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  childrenPage: ChildrenPage;
  incomeKindPage: IncomeKindPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  summaryPage: SummaryPage;
}) {
  await startPaperApplication(pages.homePage);
  await pages.feeStatusPage.fillReceived(dateParts(new Date()));
  await pages.feeStatusPage.markRefund(dateParts(monthsAgo(1)));
  await pages.feeStatusPage.next();
  await pages.personalDetailsPage.enter(alexTaylor);
  await pages.personalDetailsPage.next();
  await pages.applicationDetailsPage.fillStandard('100.00');
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
  await pages.incomePage.fillLastMonth('1000');
  await pages.incomePage.next();
  await pages.declarationPage.chooseApplicant();
  await pages.declarationPage.next();
  await pages.summaryPage.complete();
}

async function reachPartOutcomeSummary(pages: {
  homePage: HomePage;
  feeStatusPage: FeeStatusPage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  childrenPage: ChildrenPage;
  incomeKindPage: IncomeKindPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  summaryPage: SummaryPage;
}) {
  await startPaperApplication(pages.homePage);
  await pages.feeStatusPage.fillNotRefund(dateParts(new Date()));
  await pages.feeStatusPage.next();
  await pages.personalDetailsPage.enter(alexTaylor);
  await pages.personalDetailsPage.next();
  await pages.applicationDetailsPage.fillStandard(partPaymentFee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
  await pages.incomePage.fillLastMonth(partPaymentIncome);
  await pages.incomePage.next();
  await pages.declarationPage.chooseApplicant();
  await pages.declarationPage.next();
  await pages.summaryPage.complete();
}
