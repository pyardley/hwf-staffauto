// spec: specs/staff/online/process-online-application.md
// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { matchLetterTemplate } from '@support/letterTemplates';
import { createIncompleteOnlineApplication } from '@support/staff/createIncompleteOnlineApplication';
import { completeOnlineApplication } from '@support/staff/online/completeOnlineApplication';
import { submitPublicReference } from '@support/staff/online/submitPublicReference';
import { alexTaylor, dateParts, feeManager } from '@support/testData';

test.describe('Process an online application', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('A blank Look up stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Please enter a reference number')).toBeVisible();
  });

  test('An unknown reference stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('HWF-ZZZ-ZZZ');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Reference number is not recognised')).toBeVisible();
  });

  test('A public reference opens Application details', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);

    await expect(page).toHaveURL(onlineApplicationDetailsPage.path);
    await expect(onlineApplicationDetailsPage.heading()).toHaveText('Application details');
    await expect(page.getByText(`${alexTaylor.firstName} ${alexTaylor.lastName}`)).toBeVisible();
    await expect(onlineApplicationDetailsPage.feeField()).toBeVisible();
  });

  test('Look up rewrites the reference format', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference.toLowerCase());

    await expect(page).toHaveURL(onlineApplicationDetailsPage.path);
    await expect(onlineApplicationDetailsPage.heading()).toHaveText('Application details');
  });

  test('Application details rejects an empty fee', async ({
    homePage,
    onlineApplicationDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.clearFee();
    await onlineApplicationDetailsPage.next();

    await expect(onlineApplicationDetailsPage.heading()).toHaveText('Application details');
    await expect(onlineApplicationDetailsPage.errorSummary()).toContainText('Enter a court or tribunal fee');
  });

  test('Complete processing opens the digital confirmation', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await completeOnlineApplication(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      reference,
    );

    await expect(page).toHaveURL(onlineConfirmationPage.path);
    await expect(onlineConfirmationPage.heading()).toHaveText('Application complete');
    await expect(onlineConfirmationPage.reference()).toHaveText(reference);
    const letter = await onlineConfirmationPage.letter().innerText();
    expect(matchLetterTemplate(letter)).toBe('new_letters.reject.reject_over_income_no_rep_html');
  });

  test('A completed reference is not opened for processing again', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await completeOnlineApplication(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      reference,
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);

    await expect(page).not.toHaveURL(/\/online_applications\/\d+\/edit/);
    await expect(page.getByText('This application has been processed')).toBeVisible();
    await expect(page.getByRole('link', { name: 'view application' })).toBeVisible();
  });

  test('A fee at the approval threshold asks for a manager', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineFeeApprovalPage,
    onlineCheckDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference({
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
    });
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('10000.01', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineFeeApprovalPage.path);
    await onlineFeeApprovalPage.fillManager(feeManager.firstName, feeManager.lastName);
    await onlineFeeApprovalPage.next();
    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.heading()).toHaveText('Check details');
  });

  test('An incomplete online application cannot be processed', async ({ page, homePage }) => {
    const reference = createIncompleteOnlineApplication();
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(
      page.getByText('This application is incomplete and can’t be processed. Please ask the applicant to apply again.'),
    ).toBeVisible();
  });

  test('An online refund asks for the case number and date the fee was paid', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference(
      {
        publicHomePage,
        checklistPage,
        questionPage,
        publicSummaryPage,
        publicConfirmationPage,
      },
      { refund: true },
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await expect(page.getByLabel('Case number')).toBeVisible();
    await completeOnlineApplication(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      reference,
      true,
      '100.00',
    );

    await expect(page).toHaveURL(onlineConfirmationPage.path);
    const letter = await onlineConfirmationPage.letter().innerText();
    expect(matchLetterTemplate(letter)).toBe('new_letters.refund.not_eligible_non_rep_html');
  });

  test('Online income full remission goes to HMRC', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    const reference = await submitPublicReference(
      {
        publicHomePage,
        checklistPage,
        questionPage,
        publicSummaryPage,
        publicConfirmationPage,
      },
      { income: '100' },
    );
    await completeOnlineApplication(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      reference,
    );

    await expect(page).toHaveURL(/\/evidence_checks\/\d+\/hmrc\/new$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('For HMRC income checking');
  });
});
