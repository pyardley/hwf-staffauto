import { test, expect } from '@fixtures/fixtures';
import { reachWaitingEvidence } from '@support/staff/paper/completeApplication';
import { reachSummary, startPaperApplication } from '@support/staff/paper/steps';
import { invalidMonthRange, previousCalendarMonth, previousThreeCalendarMonths } from '@support/hmrcDates';
import { alexTaylor, dateParts, partPaymentFee, partPaymentIncome } from '@support/testData';

test.describe('Evidence processing branches', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ST-4.17

  test('ST-4.17 Evidence Check details Change links open the earlier evidence pages', async ({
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
    await evidenceCheckPage.continueFromResult();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check details');
    await expect(evidenceCheckPage.summaryValue('Ready to process')).toHaveText(/yes|passed/i);
    await expect(evidenceCheckPage.summaryValue('Total income').first()).toContainText(partPaymentIncome);

    const summaryUrl = page.url();
    await evidenceCheckPage.change('Ready to process');
    await expect(page).toHaveURL(/\/evidence\/\d+\/accuracy/);
    await page.goto(summaryUrl);
    await evidenceCheckPage.change('Total income');
    await expect(page).toHaveURL(/\/evidence\/\d+\/income/);

    await evidenceCheckPage.openAccuracy();
    await evidenceCheckPage.chooseIncorrect();
    await evidenceCheckPage.next();
    await evidenceCheckPage.chooseIncorrectReason('Requested sources not provided');
    await evidenceCheckPage.next();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check details');
    await expect(evidenceCheckPage.summaryValue('Reasons')).toContainText('Requested sources not provided');
    await evidenceCheckPage.change('Reasons');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'What is the reason for rejecting the evidence?',
    );
  });

  // ST-4.18

  test('ST-4.18 A blank evidence rejection reason stays on the page', async ({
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
    await evidenceCheckPage.next();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'What is the reason for rejecting the evidence?',
    );
    await expect(page.getByText('Select a reason or reasons why you are rejecting the evidence')).toBeVisible();
  });

  // ST-4.19

  // ST-4.20

  test('ST-4.19 A blank return reason and a staff error without details stay on the page', async ({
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
    await evidenceCheckPage.openReturn();
    await evidenceCheckPage.next();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is the problem?');
    await expect(page.getByText('Select from one of the options')).toBeVisible();

    await evidenceCheckPage.chooseFailedReason('staff error');
    await evidenceCheckPage.next();
    await expect(page.getByText('Please enter details of staff error')).toBeVisible();
  });

  // ST-4.21

  test('ST-4.21 Return application with staff error completes processing', async ({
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
    await evidenceCheckPage.openReturn();
    await evidenceCheckPage.chooseFailedReason('staff error');
    await evidenceCheckPage.fillStaffErrorDetails('Wrong fee entered');
    await evidenceCheckPage.next();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processing complete');
    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page.getByRole('link', { name: reference })).toHaveCount(0);
  });

  // ST-4.22

  test('ST-4.22 Return application with not arrived or too late completes processing', async ({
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
    await evidenceCheckPage.returnApplication('not arrived or too late');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processing complete');
    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page.getByRole('link', { name: reference })).toHaveCount(0);
  });

  // ST-4.23

  test('ST-4.23 Blank or invalid evidence income stays on the income page', async ({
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
    await evidenceCheckPage.next();

    await expect(page).toHaveURL(/\/evidence\/\d+\/income/);
    await expect(page.getByText('is not a number')).toBeVisible();

    await evidenceCheckPage.fillIncome('not-a-number');
    await evidenceCheckPage.next();
    await expect(page).toHaveURL(/\/evidence\/\d+\/income/);
    await expect(page.getByText('is not a number')).toBeVisible();
  });

  // ST-4.24

  // ST-4.25

  test('ST-4.24 HMRC date-range validation rejects a range that is not a calendar month', async ({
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
    await evidenceCheckPage.openHmrcCheck();

    const invalid = invalidMonthRange(previousCalendarMonth());
    await evidenceCheckPage.fillHmrcRange(invalid.from, invalid.to);
    await evidenceCheckPage.submitHmrcDates();
    await expect(page.getByText('Enter a calendar month date range')).toBeVisible();
    await expect(page).toHaveURL(/\/evidence_checks\/\d+\/hmrc$/);

    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(dateParts(new Date()));
    await feeStatusPage.next();
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillIncome('100', 'average');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    await evidenceCheckPage.openHmrcCheck();

    const invalidAverage = invalidMonthRange(previousThreeCalendarMonths());
    await evidenceCheckPage.fillHmrcRange(invalidAverage.from, invalidAverage.to);
    await evidenceCheckPage.submitHmrcDates();
    await expect(page.getByText('Enter a 3 calendar months date range')).toBeVisible();
  });

  test('ST-4.25 A valid HMRC date range continues when the HMRC API can answer', async ({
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
    await evidenceCheckPage.openHmrcCheck();

    const range = previousCalendarMonth();
    await evidenceCheckPage.fillHmrcRange(range.from, range.to);
    await evidenceCheckPage.submitHmrcDates();

    const hmrcHeading = page.getByRole('heading', { level: 1 });
    if ((await hmrcHeading.innerText()).includes('For HMRC income checking')) {
      test.skip(true, 'HMRC API credentials or a local stub are not available, so a full income match cannot be completed');
    }

    await expect(page.getByRole('heading', { level: 1 })).toContainText('HMRC income checked');
    await page.getByRole('radio', { name: 'No, there is no additional income for this application' }).check();
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check income details');
    await page.getByRole('button', { name: 'Complete processing' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Processing complete|Application complete/);
  });
});

async function reachPartOutcomeSummary(pages: {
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
