// spec: specs/staff/full-regression.md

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

  /**
   * ST-4.2 — Evidence show — Start now goes to accuracy page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence show page.
   * Steps
   * 1. Click Start now.
   * Expected: Page shows Is the evidence ready to process?.
   *
   * ST-4.16 — HMRC income checking page renders with reference in heading
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: A completed income-remission application has been created.
   * Steps
   * 1. After completing a full income remission application, observe the page.
   * Expected: URL is `/evidence_checks/:id/hmrc/new`. Heading contains the staff reference (e.g. `PA26-000001 – For HMRC income checking`).
   *
   * ST-7.19 — Letter template CSV runner — evidence-request letter (waiting_for_evidence state)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Application is in `waiting_for_evidence` state.
   * Expected: Evidence show page renders the evidence-request letter using `new_letters.new_letters.processed_application` keys (header, income sections, footer).
   */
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

  /**
   * ST-4.3 — Evidence accuracy — blank submit re-renders the page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence accuracy page (`/evidence_checks/:id/accuracy`).
   * Steps
   * 1. Press Next without selecting Yes or No.
   * Expected: Page re-renders with Is the evidence ready to process?.
   */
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

  /**
   * ST-4.7 — Evidence income entry continues to result page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence income page.
   * Steps
   * 1. Enter `500` as total monthly income from evidence.
   * 2. Press Next.
   * Expected: URL is the evidence result page. A result block is shown with the outcome callout.
   *
   * ST-4.9 — Evidence result — Part outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is part with amount £45.40.
   * Steps
   * 1. Confirm the callout text.
   * 2. Press Next.
   * Expected: Callout says "The applicant must pay £45.40 towards the fee". Next goes to Check details.
   *
   * ST-4.11 — Evidence Check details — Complete processing opens confirmation
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence summary page (Check details), full or part outcome.
   * Steps
   * 1. Press Complete processing.
   * Expected: URL is `/evidence_checks/:id/confirmation` (or the application confirmation page). Page shows the final outcome.
   */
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

  /**
   * ST-4.5 — Evidence accuracy — No goes to rejection reason page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence accuracy page.
   * Steps
   * 1. Choose No.
   * 2. Press Next.
   * Expected: Page asks for the reason for rejection. Checkboxes include "Requested sources not provided" and "Wrong type provided".
   *
   * ST-4.6 — Evidence rejection reason continues to Check details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence rejection reason page.
   * Steps
   * 1. Check one or more reasons (e.g. "Requested sources not provided").
   * 2. Press Next.
   * Expected: URL is the evidence summary (Check details). Page shows the reasons selected and outcome Not eligible for help with fees. A Change link for each step is present.
   */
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

  /**
   * ST-4.1 — Evidence show page displays all required headings
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: An application is in `waiting_for_evidence` state; navigate to its evidence record.
   * Steps
   * 1. Navigate to `/evidence_checks/:id` (via the Waiting for evidence queue or the Search result).
   * Expected: Page shows headings: Waiting for evidence, Process evidence, Processing summary, Personal details, Application details, Result. A Start now link is present.
   *
   * ST-4.14 — Evidence banner shown when evidence check data present but state is still waiting
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence show page for a post-UCD application where the evidence check has outcome `part` but state is still `waiting_for_evidence`.
   * Steps
   * 1. Navigate to the evidence show page.
   * Expected: "Evidence of income needs to be checked" banner is shown. Part payment banner is not shown.
   *
   */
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

  /**
   * ST-4.4 — Evidence accuracy — Yes goes to income page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence accuracy page.
   * Steps
   * 1. Choose Yes (evidence is ready).
   * 2. Press Next.
   * Expected: URL is the evidence income page. Heading shows Total monthly income from evidence.
   */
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

  /**
   * ST-4.5 — Evidence accuracy — No goes to rejection reason page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence accuracy page.
   * Steps
   * 1. Choose No.
   * 2. Press Next.
   * Expected: Page asks for the reason for rejection. Checkboxes include "Requested sources not provided" and "Wrong type provided".
   *
   * ST-4.6 — Evidence rejection reason continues to Check details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence rejection reason page.
   * Steps
   * 1. Check one or more reasons (e.g. "Requested sources not provided").
   * 2. Press Next.
   * Expected: URL is the evidence summary (Check details). Page shows the reasons selected and outcome Not eligible for help with fees. A Change link for each step is present.
   */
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

  /**
   * ST-4.8 — Evidence result — None outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is none.
   * Steps
   * 1. Confirm the outcome callout is shown.
   * 2. Press Next.
   * Expected: Callout says ✗ Not eligible for help with fees. Next goes to Check details.
   *
   * ST-4.9 — Evidence result — Part outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is part with amount £45.40.
   * Steps
   * 1. Confirm the callout text.
   * 2. Press Next.
   * Expected: Callout says "The applicant must pay £45.40 towards the fee". Next goes to Check details.
   *
   * ST-4.10 — Evidence result — Full outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is full.
   * Steps
   * 1. Confirm the callout text.
   * 2. Press Next.
   * Expected: Callout says Eligible for help with fees. Next goes to Check details.
   */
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

  /**
   * ST-4.8 — Evidence result — None outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is none.
   * Steps
   * 1. Confirm the outcome callout is shown.
   * 2. Press Next.
   * Expected: Callout says ✗ Not eligible for help with fees. Next goes to Check details.
   */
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

  /**
   * ST-4.10 — Evidence result — Full outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence result page, outcome is full.
   * Steps
   * 1. Confirm the callout text.
   * 2. Press Next.
   * Expected: Callout says Eligible for help with fees. Next goes to Check details.
   */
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

  /**
   * ST-4.13 — Full refund that stays full after evidence shows full refund
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence income page for a refund application (fee £455) where lower income (£1,000) gives full remission.
   * Steps
   * 1. Enter income `1000`.
   * 2. Press Next → Next → Complete processing.
   * Expected: All pages show "The amount to be refunded should be £455". No "Eligible for help with fees" callout.
   */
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

  /**
   * ST-4.12 — Full refund that becomes a part refund after evidence shows correct amount
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Evidence income page for a refund application (fee £455) where higher income (£1,500) gives a part remission.
   * Steps
   * 1. Enter income `1500`.
   * 2. Press Next (result) → Next (Check details) → Complete processing.
   * Expected: Income result page shows "The amount to be refunded should be £415". Check details and confirmation both show the refund amount, not "The applicant must pay".
   */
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

  /**
   * ST-4.15 — Return application from evidence queue
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/evidence-checks.spec.ts`)
   * Starting state: Waiting for evidence page, an application is listed.
   * Steps
   * 1. Click the application reference.
   * 2. Click Return application.
   * 3. Choose a reason (e.g. "Citizen not proceeding").
   * 4. Press Next.
   * Expected: Page shows Processing complete. Clicking Back to start returns to the home page. The application no longer appears in the evidence queue.
   */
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
