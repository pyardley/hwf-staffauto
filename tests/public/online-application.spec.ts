// spec: specs/public/online-application.md
// Staff completion: specs/staff/online/process-online-application.md

import { test, expect } from '@fixtures/fixtures';
import { matchLetterTemplate } from '@support/letterTemplates';
import { answerPublicApplication, openPublicApplication, referenceFromConfirmation, submitPublicSummary } from '@support/public/onlineApplication';
import { litigationFriend } from '@support/testData';
import { completeOnlineApplication } from '@support/staff/online/completeOnlineApplication';
import { ConfirmationPage } from '@pages/staff/online/ConfirmationPage';

test.describe('Public application', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('Start now opens the checklist, and Continue opens Refund', async ({ publicHomePage, checklistPage, publicPage }) => {
    await publicHomePage.start();

    await expect(checklistPage.heading()).toHaveText('Important: read before you start');
    await checklistPage.continue();

    await expect(publicPage).toHaveURL(/\/questions\/fee(?:\?|$)/);
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Have you already paid the court or tribunal fee?');
  });

  test('Refund rejects an empty submit', async ({ publicHomePage, checklistPage, questionPage, publicPage }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.continue();

    await expect(publicPage).toHaveURL(/\/questions\/fee(?:\?|$)/);
    await expect(publicPage.getByRole('alert')).toBeVisible();
  });

  test('An applicant using an online service receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);

    await expect(publicSummaryPage.page.getByText('Less than £4,250')).toBeVisible();
    await expect(publicSummaryPage.page.getByText('£5,000')).toBeVisible();
    await expect(publicSummaryPage.page.getByText('Online service', { exact: true })).toBeVisible();
    await submitPublicSummary(publicSummaryPage);

    await expect(publicConfirmationPage.referenceHeading()).toBeVisible();
    await expect(publicPage.getByText(/add this reference number to your online court\/tribunal application/i)).toBeVisible();
    const reference = await referenceFromConfirmation(publicConfirmationPage);
    expect(reference).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);

    await completeAndExpectLetter(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
      reference,
      'new_letters.reject.reject_over_income_no_rep_html',
    );
  });

  test('A litigation friend receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { representative: true });

    await expect(publicSummaryPage.page.getByText(`${litigationFriend.firstName} ${litigationFriend.lastName}`)).toBeVisible();
    await submitPublicSummary(publicSummaryPage);
    const reference = await referenceFromConfirmation(publicConfirmationPage);

    await completeAndExpectLetter(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
      reference,
      'new_letters.reject.reject_over_income_html',
    );
  });

  test('Savings of £16,000 or more still reaches confirmation', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, {
      savings: 'over-16000',
      afterSavings: async () => {
        await expect(publicPage).toHaveURL(/\/questions\/benefit(?:\?|$)/);
      },
    });
    await submitPublicSummary(publicSummaryPage);
    const reference = await referenceFromConfirmation(publicConfirmationPage);

    await completeAndExpectLetter(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
      reference,
      'new_letters.reject.reject_over_savings_non_rep_html',
    );
  });

  test('A refund skips the paper-or-online question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
    homePage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { refund: true });

    await expect(publicPage).toHaveURL(/\/summary(?:\?|$)/);
    await expect(publicPage.getByRole('heading', { name: /paper or using an online service/ })).toHaveCount(0);
    await submitPublicSummary(publicSummaryPage);
    const reference = await referenceFromConfirmation(publicConfirmationPage);

    await completeAndExpectLetter(
      homePage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
      reference,
      'new_letters.refund.not_eligible_non_rep_html',
      true,
    );
  });

  test('Finish without the confirmation checkbox', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await submitPublicSummary(publicSummaryPage);
    await publicConfirmationPage.finish();

    await expect(publicPage).toHaveURL(publicConfirmationPage.path);
    await expect(publicPage.getByRole('alert').getByText('You must confirm you will add the above reference number to your online court/tribunal application')).toBeVisible();
  });

  test('Summary without the declaration', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await publicSummaryPage.submit();

    await expect(publicPage).toHaveURL(/\/summary(?:\?|$)/);
    await expect(publicPage.getByRole('alert').getByText('Select whether you are the applicant/litigation friend or legal representative completing this application')).toBeVisible();
  });
});

async function completeAndExpectLetter(
  homePage: Parameters<typeof completeOnlineApplication>[0],
  applicationDetailsPage: Parameters<typeof completeOnlineApplication>[1],
  checkDetailsPage: Parameters<typeof completeOnlineApplication>[2],
  confirmationPage: ConfirmationPage,
  reference: string,
  expectedTemplate: string,
  refund = false,
) {
  await completeOnlineApplication(homePage, applicationDetailsPage, checkDetailsPage, reference, refund);
  await expect(confirmationPage.page).toHaveURL(confirmationPage.path);
  await expect(confirmationPage.heading()).toHaveText('Application complete');
  await expect(confirmationPage.reference()).toHaveText(reference);
  const letter = await confirmationPage.letter().innerText();
  expect(matchLetterTemplate(letter)).toBe(expectedTemplate);
}
