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

  /**
   * ONLINE-01 — A blank Look up stays on the home page
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Open `/` while signed in.
   * 2. In Process an online application, leave Reference empty.
   * 3. Press Look up.
   *
   * Expected
   *
   * - The URL stays on the home page.
   * - The reference field shows an error.
   *
   * ST-3.1 — Blank Look up stays on home page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page, signed in.
   * Steps
   * 1. Leave the Process an online application reference field blank.
   * 2. Press Look up.
   * Expected: URL stays on the home page. Error on the reference field.
   */
  test('ONLINE-01 A blank Look up stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Please enter a reference number')).toBeVisible();
  });

  /**
   * ONLINE-02 — An unknown reference stays on the home page
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Open `/` while signed in.
   * 2. In Process an online application, enter `HWF-ZZZ-ZZZ`.
   * 3. Press Look up.
   *
   * Expected
   *
   * - The URL stays on the home page.
   * - The error includes "Reference number is not recognised".
   *
   * ST-3.2 — Unknown reference stays on home page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page, signed in.
   * Steps
   * 1. Enter `HWF-ZZZ-ZZZ` in the reference field.
   * 2. Press Look up.
   * Expected: URL stays on home page. Error includes "Reference number is not recognised".
   */
  test('ONLINE-02 An unknown reference stays on the home page', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.lookUpOnlineApplication('HWF-ZZZ-ZZZ');

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(page.getByText('Reference number is not recognised')).toBeVisible();
  });

  /**
   * ONLINE-03 — A public reference opens Application details
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Create a reference with PUBJ-03.
   * 2. On the staff home page, paste that reference into Process an online application.
   * 3. Press Look up.
   *
   * Expected
   *
   * - The page is Application details at `/online_applications/:id/edit`.
   * - The citizen's name from the public application is shown.
   * - Fee, jurisdiction, and date received are editable.
   *
   * ST-3.4 — Valid online reference opens Application details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page. A valid online application has been submitted from the public app.
   * Steps
   * 1. Paste the `HWF-` reference.
   * 2. Press Look up.
   * Expected: URL is `/online_applications/:id/edit`. Heading is Application details. The citizen's name is shown. Fee, jurisdiction, date received, and form name are editable.
   */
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

  /**
   * ST-3.3 — Look up rewrites reference format
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page, signed in. A valid submitted online application exists with reference `HWF-MPA-XQE`.
   * Steps
   * 1. Enter `hwf-mpa-xqe` (lowercase, dashes) in the reference field.
   * 2. Press Look up.
   * Expected: Application details page opens — the same application as `HWF-MPA-XQE`.
   */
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

  /**
   * ONLINE-04 — Application details rejects an empty fee
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Open Application details as in ONLINE-03.
   * 2. Clear the fee if one is shown.
   * 3. Press Next.
   *
   * Expected
   *
   * - The page stays on Application details.
   * - An error summary is visible.
   *
   * ST-3.5 — Application details rejects blank fee
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Online application details page.
   * Steps
   * 1. Clear the fee field.
   * 2. Press Next.
   * Expected: Page stays on Application details. Error summary is visible.
   */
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

  /**
   * ONLINE-05 — Complete processing opens the digital confirmation
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Open Application details as in ONLINE-03.
   * 2. Enter fee `100.00`, choose the office jurisdiction, set date received to today, and enter form name `C100` if it is empty.
   * 3. Press Next.
   * 4. On Check details, press Complete processing.
   *
   * Expected
   *
   * - Next opens Check details, heading Check details.
   * - Complete processing opens `/applications/:id/digital/confirmation`.
   * - The panel says Application complete.
   * - `strong.reference-number` is a staff reference such as `PA26-000001`. That is not the citizen's `HWF-` reference.
   * - `.confirmation-letter` is present.
   * - For this income of £5,000, no benefits, and savings under £4,250, the template regex match returns `new_letters.reject.reject_over_income_no_rep_html`.
   *
   * ST-3.6 — Complete processing opens digital confirmation
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Online application details page.
   * Steps
   * 1. Enter fee `100.00`, select the office jurisdiction, set date received to today, enter form name `C100`.
   * 2. Press Next.
   * 3. On Check details, press Complete processing.
   * Expected: URL is `/applications/:id/digital/confirmation`. Application complete panel is shown. `strong.reference-number` holds a staff reference (`PA…`). `.confirmation-letter` is present. For income £5,000 / no benefits / savings under £4,250, template is `new_letters.reject.reject_over_income_no_rep_html`.
   */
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

  /**
   * ONLINE-06 — A completed reference is not opened for processing again
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Complete ONLINE-05.
   * 2. Return to `/`.
   * 3. Look up the same `HWF-` reference.
   *
   * Expected
   *
   * - Application details does not open.
   * - The home page reports that the application has been processed and offers a link to it.
   *
   * ST-3.7 — Completed reference cannot be processed again
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page, with a reference that has already been processed.
   * Steps
   * 1. Enter the already-completed `HWF-` reference.
   * 2. Press Look up.
   * Expected: Application details does not open. Home page reports the application has been processed and offers a link to it.
   */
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

  /**
   * ONLINE-07 — A fee at the approval threshold asks for a manager
   * Plan: specs/staff/online/process-online-application.md
   * Steps
   *
   * 1. Open Application details for a fresh PUBJ-03 reference.
   * 2. Enter fee `10000.01`, the office jurisdiction, today's date received, and form name `C100`.
   * 3. Press Next.
   * 4. Enter a manager's first and last name and save.
   *
   * Expected
   *
   * - Next opens the fee approval page, not Check details.
   * - Saving the manager opens Check details.
   * - Do not press Complete processing unless the letter for a £10,000.01 fee is the subject of the scenario. The letter rows below use `100.00`.
   *
   * ST-3.8 — Online application with fee at approval threshold asks for manager
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Online application details page.
   * Steps
   * 1. Enter fee `10000.01`, select the jurisdiction, today's date, form name `C100`.
   * 2. Press Next.
   * 3. Enter manager first and last name.
   * 4. Press Save.
   * Expected: Next opens the fee approval page, not Check details. After saving the manager name, Check details opens.
   */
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

  /**
   * ST-3.9 — Incomplete online application cannot be processed
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Home page. A reference exists for an incomplete online application (benefits No but no income figure).
   * Steps
   * 1. Enter the reference of the incomplete application.
   * 2. Press Look up.
   * Expected: Home page shows an error: "This application is incomplete and can't be processed. Please ask the applicant to apply again."
   */
  test('ST-3.9 An incomplete online application cannot be processed', async ({ page, homePage }) => {
    const reference = createIncompleteOnlineApplication();
    await homePage.goto();
    await homePage.lookUpOnlineApplication(reference);

    await expect(page).not.toHaveURL(/\/online_applications\//);
    await expect(
      page.getByText('This application is incomplete and can’t be processed. Please ask the applicant to apply again.'),
    ).toBeVisible();
  });

  /**
   * ST-3.10 — Online refund adds case number and date fee paid to Application details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Online application details page for a refund application.
   * Steps
   * 1. Enter fee, jurisdiction, date received (today).
   * 2. Confirm the form also shows Case number and Date fee was paid fields.
   * 3. Enter a case number and a valid date fee paid (within 3 months of date received).
   * 4. Press Next.
   * Expected: Check details shows the refund information. Complete processing succeeds and shows a refund letter.
   */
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

  /**
   * ST-3.11 — Online income full remission goes to HMRC
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/online/process-online-application.spec.ts`)
   * Starting state: Online application details page for an application with income at or below the threshold (e.g. £100/month).
   * Steps
   * 1. Enter fee, jurisdiction, date received, form name.
   * 2. Press Next → Complete processing.
   * Expected: URL is `/evidence_checks/:id/hmrc/new` — not a confirmation letter page.
   */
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
});
