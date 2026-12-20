// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import {
  reachSummary,
  startPaperApplication,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, partPaymentFee, partPaymentIncome } from '@support/testData';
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

  test('A full income remission opens HMRC, and skipping it opens waiting for evidence', async ({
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

  test('Evidence accuracy blank submit stays on the page', async ({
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

  test('Correct evidence and matching income completes processing', async ({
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

  test('Incorrect evidence returns the application', async ({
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
});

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
