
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

  // ST-5.1

  // ST-5.5

  // ST-5.10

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

  // ST-5.8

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

  // ST-5.3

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

  // ST-5.2

  // ST-5.11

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

  // ST-5.4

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

  // ST-5.6

  // ST-5.7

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

  // ST-5.9

  // ST-5.12

  test('ST-5.12 Part-payment Check details Change links open accuracy', async ({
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
    const readyReference = await createWaitingPartPayment({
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
      readyReference,
    );
    await expect(partPaymentSummaryPage.valueFor('Ready to process')).toContainText(/yes|passed/i);
    await partPaymentSummaryPage.change('Ready to process');
    await expect(page).toHaveURL(partPaymentAccuracyPage.path);

    const failedReference = await createWaitingPartPayment({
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
    await reachPartPaymentNotReadySummary(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage },
      failedReference,
      'REASON',
    );
    await expect(partPaymentSummaryPage.valueFor('Reasons')).toHaveText('REASON');
    await partPaymentSummaryPage.change('Reasons');
    await expect(page).toHaveURL(partPaymentAccuracyPage.path);
  });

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
