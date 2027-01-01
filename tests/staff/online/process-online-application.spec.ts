
import { test, expect } from '@fixtures/fixtures';
import { matchLetterTemplate } from '@support/letterTemplates';
import { backdateOnlineApplication } from '@support/staff/backdateOnlineApplication';
import { createIncompleteOnlineApplication } from '@support/staff/createIncompleteOnlineApplication';
import { completeOnlineApplication } from '@support/staff/online/completeOnlineApplication';
import { submitPublicReference } from '@support/staff/online/submitPublicReference';
import { applicantIncomeKindLabel } from '@support/incomeKinds';
import {
  alexTaylor,
  dateParts,
  feeManager,
  govUkLong,
  samPartner,
  spacedNi,
  litigationFriend,
} from '@support/testData';

test.describe('Process an online application', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // ONLINE-01

  // ST-3.1

  test('ONLINE-01 A blank Look up stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Please enter a reference number')).toBeVisible();
  });

  // ONLINE-02

  // ST-3.2

  test('ONLINE-02 An unknown reference stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('HWF-ZZZ-ZZZ');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Reference number is not recognised')).toBeVisible();
  });

  // ONLINE-03

  // PUBJ-03

  // ST-3.4

  test('ONLINE-03 A public reference opens Application details', async ({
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

  // ST-3.3

  test('ST-3.3 Look up rewrites the reference format', async ({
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

  // ONLINE-04

  // ONLINE-03

  // ST-3.5

  test('ONLINE-04 Application details rejects an empty fee', async ({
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

  // ONLINE-05

  // ONLINE-03

  // ST-3.6

  test('ONLINE-05 Complete processing opens the digital confirmation', async ({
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

  // ONLINE-06

  // ONLINE-05

  // ST-3.7

  test('ONLINE-06 A completed reference is not opened for processing again', async ({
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

  // ONLINE-07

  // PUBJ-03

  // ST-3.8

  test('ONLINE-07 A fee at the approval threshold asks for a manager', async ({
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

  // ST-3.9

  test('ST-3.9 An incomplete online application cannot be processed', async ({ page, homePage }) => {
    const reference = createIncompleteOnlineApplication();
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(
      page.getByText('This application is incomplete and can’t be processed. Please ask the applicant to apply again.'),
    ).toBeVisible();
  });

  // ST-3.10

  test('ST-3.10 An online refund asks for the case number and date the fee was paid', async ({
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

  // ST-3.11

  test('ST-3.11 Online income full remission goes to HMRC', async ({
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

  // ONLINE-08

  // ONLINE-05

  test('ONLINE-08 Check details shows the entered answers and Change links', async ({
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
    const received = dateParts(new Date());
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', received, 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.heading()).toHaveText('Check details');
    await expect(onlineCheckDetailsPage.valueFor('Date received')).toHaveText(govUkLong(received));
    await expect(onlineCheckDetailsPage.valueFor('Refund request')).toHaveText('No');
    await expect(onlineCheckDetailsPage.valueFor('Full name')).toHaveText(
      `${alexTaylor.firstName} ${alexTaylor.lastName}`,
    );
    await expect(onlineCheckDetailsPage.valueFor('Date of birth')).toHaveText(govUkLong(alexTaylor));
    await expect(onlineCheckDetailsPage.valueFor('National Insurance number')).toHaveText(
      spacedNi(alexTaylor.niNumber ?? ''),
    );
    await expect(onlineCheckDetailsPage.valueFor('Status')).toHaveText('Single');
    await expect(onlineCheckDetailsPage.valueFor('Fee')).toHaveText('£100.00');
    await expect(onlineCheckDetailsPage.valueFor('Jurisdiction')).toHaveText(
      onlineApplicationDetailsPage.lastJurisdiction,
    );
    await expect(onlineCheckDetailsPage.valueFor('Form number')).toHaveText('C100');
    await expect(onlineCheckDetailsPage.valueFor('Less than £4,250')).toHaveText('Yes');
    await expect(onlineCheckDetailsPage.valueFor('Benefits declared in application')).toHaveText('No');
    await expect(
      onlineCheckDetailsPage.valueFor('Applicant has children living with them or that they are financially supporting'),
    ).toHaveText('No');
    await expect(onlineCheckDetailsPage.valueFor('Total income')).toHaveText('£5,000.00');
    await expect(onlineCheckDetailsPage.valueFor('Income period')).toHaveText('last calendar month');
    await expect(onlineCheckDetailsPage.valueFor("Applicant's income type")).toHaveText(
      applicantIncomeKindLabel('wage'),
    );

    const summaryUrl = page.url();
    for (const field of ['Date received', 'Fee', 'Jurisdiction', 'Form number']) {
      await onlineCheckDetailsPage.change(field);
      await expect(page).toHaveURL(onlineApplicationDetailsPage.path);
      await expect(onlineApplicationDetailsPage.heading()).toHaveText('Application details');
      await page.goto(summaryUrl);
      await expect(onlineCheckDetailsPage.heading()).toHaveText('Check details');
    }
  });

  // ONLINE-09

  test('ONLINE-09 Refund Check details shows the fee paid date and Change link', async ({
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
      { refund: true },
    );
    const received = dateParts(new Date());
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', received, 'C100');
    await onlineApplicationDetailsPage.fillRefund('CASE123', received);
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.valueFor('Refund request')).toHaveText('Yes');
    await expect(onlineCheckDetailsPage.valueFor('Date fee paid')).toHaveText(govUkLong(received));
    await onlineCheckDetailsPage.change('Date fee paid');
    await expect(page).toHaveURL(onlineApplicationDetailsPage.path);
  });

  // ONLINE-10

  test('ONLINE-10 An online emergency case shows the reason on Check details', async ({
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
    const reason = 'The hearing is listed within the next few days';
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.markEmergency(reason);
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.valueFor('Reason for emergency')).toHaveText(reason);
    await onlineCheckDetailsPage.change('Reason for emergency');
    await expect(page).toHaveURL(onlineApplicationDetailsPage.path);
  });

  // ONLINE-11

  test('ONLINE-11 Online discretion Yes reaches Check details', async ({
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
    backdateOnlineApplication(reference, 4);
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await expect(page.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await onlineApplicationDetailsPage.next();
    await expect(onlineApplicationDetailsPage.heading()).toHaveText('Application details');
    await expect(onlineApplicationDetailsPage.errorSummary()).toContainText(
      'This application was received more than 3 months ago, are you sure you want to continue?',
    );

    await onlineApplicationDetailsPage.chooseDiscretionYes();
    await onlineApplicationDetailsPage.next();
    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.heading()).toHaveText('Check details');
  });

  // ONLINE-12

  test('ONLINE-12 A blank online fee-approval submit stays on the page', async ({
    page,
    homePage,
    onlineApplicationDetailsPage,
    onlineFeeApprovalPage,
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
    await onlineFeeApprovalPage.next();
    await expect(page).toHaveURL(onlineFeeApprovalPage.path);
    await expect(page.getByText("Enter a manager's first name")).toBeVisible();
    await expect(page.getByText("Enter a manager's last name")).toBeVisible();
  });

  // ONLINE-13

  test('ONLINE-13 Married online Check details shows the partner', async ({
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
      { married: true },
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.valueFor('Status')).toHaveText('Married or living with someone');
    await expect(onlineCheckDetailsPage.valueFor("Partner's full name")).toContainText(samPartner.firstName);
    await expect(onlineCheckDetailsPage.valueFor('Partner’s income type')).toHaveText(applicantIncomeKindLabel('wage'));
  });

  // ONLINE-14

  test('ONLINE-14 Online Check details shows children in both age bands', async ({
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
      { children: 2 },
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(
      onlineCheckDetailsPage.valueFor('Applicant has children living with them or that they are financially supporting'),
    ).toHaveText('Yes');
    await expect(onlineCheckDetailsPage.valueFor('Number of children')).toContainText('2 (aged 0-13)');
  });

  // ONLINE-15

  test('ONLINE-15 Online probate Check details shows the deceased', async ({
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
      { probate: true },
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.valueFor('Name of the deceased')).toHaveText('Jordan Hale');
    await expect(onlineCheckDetailsPage.valueFor('Date of their death')).toHaveText(govUkLong(dateParts(new Date())));
  });

  // ONLINE-16

  test('ONLINE-16 Legal representative online Check details shows the representative', async ({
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
      { legalRepresentative: true },
    );
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);
    await onlineApplicationDetailsPage.fillCourtDetails('100.00', dateParts(new Date()), 'C100');
    await onlineApplicationDetailsPage.next();

    await expect(page).toHaveURL(onlineCheckDetailsPage.path);
    await expect(onlineCheckDetailsPage.valueFor('Declaration and statement of truth signed by')).toHaveText(
      'Legal representative',
    );
    await expect(onlineCheckDetailsPage.valueFor('Full name').nth(1)).toContainText(litigationFriend.firstName);
    await expect(onlineCheckDetailsPage.valueFor('Organisation')).toHaveText('Hale and Co');
  });
});
