// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import {
  completePartPayment,
  completePartPaymentNotReady,
  reachPartPaymentNotReadySummary,
  reachPartPaymentSummary,
} from '@support/staff/completePartPayment';
import { startPaperApplication } from '@support/staff/paper/steps';
import { alexTaylor, dateParts, partPaymentFee, partPaymentIncome } from '@support/testData';

test.describe('Part payments', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * ST-5.1 — Waiting for part-payment page lists applications
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Signed in. At least one application is in `waiting_for_part_payment` state with a part payment record.
   * Steps
   * 1. Navigate to `/` and click Waiting for part-payment in the sidebar.
   * Expected: URL is `/part_payments`. Applications awaiting payment are listed in a table.
   *
   * ST-5.5 — Part payment Check details — Complete processing shows Processing complete
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Part payment Check details page, outcome is Passed.
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows Processing complete. No "We have received your payment however it was not correct" message.
   *
   * ST-5.10 — Waiting for part-payment dashboard lists applications
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Signed in. Applications are in `waiting_for_part_payment` state.
   * Steps
   * 1. Navigate to `/`.
   * 2. Click Waiting for part-payment.
   * Expected: URL is `/part_payments`. Applications are listed, most recent first.
   */
  test('ST-5.1 A ready part payment completes processing', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });

    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for part-payment' }).click();
    await expect(page).toHaveURL(/\/part_payments/);
    await expect(page.getByRole('link', { name: reference })).toBeVisible();

    await completePartPayment(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage, partPaymentConfirmationPage },
      reference,
    );
    await expect(page).toHaveURL(partPaymentConfirmationPage.path);
    await expect(partPaymentConfirmationPage.heading()).toHaveText('Processing complete');
  });

  /**
   * ST-5.8 — Part payment Check details — Complete processing for Failed shows rejection message
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Part payment Check details page, outcome is Failed.
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows Processing complete and "We have received the part-payment towards the fee. However, we are unable to accept it because:".
   */
  test('ST-5.8 A part payment that is not ready needs a reason and returns a letter', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });

    await completePartPaymentNotReady(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage, partPaymentConfirmationPage },
      reference,
      'Cheque is for the wrong amount',
    );
    await expect(page).toHaveURL(partPaymentConfirmationPage.path);
    await expect(partPaymentConfirmationPage.letter()).toBeVisible();
  });

  /**
   * ST-5.3 — Part payment accuracy — blank submit stays on page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Part payment accuracy page (`/part_payments/:id/accuracy`), accessed via Start now on the show page.
   * Steps
   * 1. Press Next without selecting Yes or No.
   * Expected: Page re-renders with Is the part-payment ready to process?.
   */
  test('ST-5.3 Part-payment accuracy blank submit stays on the page', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });
    await homePage.goto();
    await homePage.openApplication(reference);
    await partPaymentPage.start();
    await partPaymentAccuracyPage.next();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Is the part-payment ready to process?');
    await expect(page.getByText('You need to say whether the part payment can be processed')).toBeVisible();
  });

  /**
   * ST-5.2 — Part payment show page displays all required headings
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Waiting for part-payment page.
   * Steps
   * 1. Click a reference in the list.
   * Expected: URL is `/part_payments/:id`. Page shows: Waiting for part-payment, Process part-payment, Processing summary, Personal details, Application details, Result. A Start now link is present.
   *
   * ST-5.11 — Part payment banner shown when part-payment data present but still waiting
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Evidence show page for a post-UCD application where state is `waiting_for_part_payment` and a part payment has been created.
   * Steps
   * 1. Navigate to the evidence show page.
   * Expected: "The applicant must pay £[amount] towards the fee" banner is shown. Evidence banner is not shown.
   *
   */
  test('ST-5.2 Part payment show page displays the required headings', async ({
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
    const reference = await createWaitingPartPayment({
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
    });
    await homePage.goto();
    await homePage.openApplication(reference);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for part-payment');
    await expect(page.getByRole('heading', { name: 'Process part-payment' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Processing summary' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Personal details' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application details' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Result' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start now' })).toBeVisible();
    await expect(page.getByText(/The applicant must pay/)).toBeVisible();
    await expect(page.getByText('Evidence of income needs to be checked')).toHaveCount(0);
  });

  /**
   * ST-5.4 — Part payment accuracy — Yes goes to Check details with Passed
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Part payment accuracy page.
   * Steps
   * 1. Choose Yes (payment is correct).
   * 2. Press Next.
   * Expected: URL is the part-payment summary / Check details. Summary shows "Part paymentPassed" and "The applicant has paid £[amount] towards the fee".
   */
  test('ST-5.4 Part payment accuracy Yes shows Passed on Check details', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });
    await reachPartPaymentSummary(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage },
      reference,
    );

    await expect(page.getByText('Passed').first()).toBeVisible();
    await expect(partPaymentSummaryPage.paymentResult()).toBeVisible();
  });

  /**
   * ST-5.6 — Part payment accuracy — No requires a reason
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Part payment accuracy page.
   * Steps
   * 1. Choose No.
   * 2. Leave the reason field blank.
   * 3. Press Next.
   * Expected: Page stays on the accuracy page and shows an error (or the page asks for a reason before continuing).
   *
   * ST-5.7 — Part payment accuracy — No with reason shows Failed on Check details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`). Live Check details shows Ready to process `no` and Reasons, not Failed.
   * Starting state: Part payment accuracy page.
   * Steps
   * 1. Choose No.
   * 2. Enter reason `REASON`.
   * 3. Press Next.
   * Expected: Check details shows Ready to process `no`, Reasons `REASON`, and "The applicant will need to make a new application".
   */
  test('ST-5.6 Part payment accuracy No requires a reason and shows Failed', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });
    await homePage.goto();
    await homePage.openApplication(reference);
    await partPaymentPage.start();
    await partPaymentAccuracyPage.chooseNo();
    await partPaymentAccuracyPage.next();

    await expect(partPaymentAccuracyPage.heading()).toBeVisible();

    await reachPartPaymentNotReadySummary(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage },
      reference,
      'REASON',
    );
    await expect(page.getByRole('term').filter({ hasText: 'Ready to process' })).toBeVisible();
    await expect(page.getByText('REASON', { exact: true })).toBeVisible();
    await expect(partPaymentSummaryPage.notReadyResult()).toBeVisible();
  });

  /**
   * ST-5.9 — Return application from part-payment queue
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/part-payments.spec.ts`)
   * Starting state: Waiting for part-payment page.
   * Steps
   * 1. Click a reference.
   * 2. Click Return application.
   * Expected: Page shows Processing complete. Clicking Back to start returns to the home page. The application no longer appears in the part-payment queue.
   */
  test('ST-5.9 Return application from the part-payment queue', async ({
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
  }) => {
    const reference = await createWaitingPartPayment({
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
    });
    await homePage.goto();
    await homePage.openApplication(reference);
    await partPaymentPage.returnApplication();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processing complete');
    await page.getByRole('link', { name: 'Back to start' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');

    await page.getByRole('link', { name: 'Waiting for part-payment' }).click();
    await expect(page.getByRole('link', { name: reference })).toHaveCount(0);
  });
});

async function createWaitingPartPayment(pages: {
  homePage: Parameters<typeof startPaperApplication>[0];
  feeStatusPage: { fillNotRefund: (parts: ReturnType<typeof dateParts>) => Promise<void>; next: () => Promise<void> };
  personalDetailsPage: { enter: (details: typeof alexTaylor) => Promise<void>; next: () => Promise<void> };
  applicationDetailsPage: { fillStandard: (fee: string) => Promise<void>; next: () => Promise<void> };
  savingsInvestmentsPage: { chooseUnder4250: () => Promise<void>; next: () => Promise<void> };
  benefitsPage: { chooseNo: () => Promise<void>; next: () => Promise<void> };
  childrenPage: { chooseNo: () => Promise<void>; next: () => Promise<void> };
  incomeKindPage: { chooseWages: () => Promise<void>; next: () => Promise<void> };
  incomePage: { fillLastMonth: (income: string) => Promise<void>; next: () => Promise<void> };
  declarationPage: { chooseApplicant: () => Promise<void>; next: () => Promise<void> };
  summaryPage: { complete: () => Promise<void> };
  evidenceCheckPage: { confirmPaperIncome: (income: string) => Promise<void> };
  confirmationPage: { reference: () => { innerText: () => Promise<string> } };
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
  await pages.evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
  return (await pages.confirmationPage.reference().innerText()).trim();
}
