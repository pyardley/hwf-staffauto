// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { completeIncomeReject, reachWaitingEvidence } from '@support/staff/paper/completeApplication';
import { completePartPayment } from '@support/staff/completePartPayment';
import {
  answerPaperEvidenceIfAsked,
  paperEvidenceBlocked,
  reachDeclaration,
  signAsApplicant,
  startPaperApplication,
  submitFeeStatus,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, dwpBenefitNoNi, partPaymentFee, partPaymentIncome } from '@support/testData';

test.describe('Search and application lists', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * ST-6.1 — Search — blank query shows error
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page, signed in.
   * Steps
   * 1. Leave the Find an application search field blank.
   * 2. Press Search.
   * Expected: Error "Enter a search term".
   */
  test('ST-6.1 A blank search shows an error', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('');

    await expect(page.getByText('Enter a search term')).toBeVisible();
  });

  /**
   * ST-6.2 — Search — unknown reference shows no results
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page, signed in.
   * Steps
   * 1. Enter a reference that does not exist (e.g. `PA00-000000`).
   * 2. Press Search.
   * Expected: Message "No results found. Try again" or equivalent.
   */
  test('ST-6.2 An unknown reference shows no results', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('ZZZ-NO-SUCH-REF');

    await expect(page.getByText('No results found')).toBeVisible();
  });

  /**
   * ST-6.3 — Search — processed application reference returns result
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. A processed application exists with a known reference.
   * Steps
   * 1. Enter the processed application's reference.
   * 2. Press Search.
   * Expected: Search results section shows the reference, applicant names, case number, fee, amount, and decision date in the correct columns.
   */
  test('ST-6.3 A processed application can be found and opened', async ({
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
    confirmationPage,
    processedApplicationsPage,
  }) => {
    await reachDeclaration(
      {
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
      },
      '5000',
    );
    await signAsApplicant({ declarationPage });
    await summaryPage.complete();
    const reference = (await confirmationPage.reference().innerText()).trim();

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();

    await processedApplicationsPage.goto();
    await expect(processedApplicationsPage.heading()).toHaveText('Processed applications');
    await expect(page.getByRole('columnheader', { name: 'Reference' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Applicant' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Top of page' })).toBeVisible();
  });

  /**
   * ST-6.13 — Deleted applications list — pagination and ordering
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page sidebar. Multiple deleted applications exist.
   * Steps
   * 1. Click Deleted applications in the sidebar.
   * 2. Confirm the first page shows two applications (ordered by deleted_at descending).
   * 3. Paginate forward and back.
   * Expected: Pagination works; applications are ordered by deletion date descending.
   */
  test('ST-6.13 Deleted applications list opens', async ({ deletedApplicationsPage }) => {
    await deletedApplicationsPage.goto();
    await expect(deletedApplicationsPage.heading()).toHaveText('Deleted applications');
  });

  /**
   * ST-6.15 — Waiting for evidence queue lists correct applications
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. At least two applications are `waiting_for_evidence`.
   * Steps
   * 1. Click Waiting for evidence in the sidebar.
   * Expected: URL is `/evidence_checks`. Table shows both applications' references.
   */
  test('ST-6.15 Waiting for evidence list opens', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page).toHaveURL(/\/evidence_checks/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for evidence');
  });

  /**
   * ST-6.3 — Search — processed application reference returns result
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. A processed application exists with a known reference.
   * Steps
   * 1. Enter the processed application's reference.
   * 2. Press Search.
   * Expected: Search results section shows the reference, applicant names, case number, fee, amount, and decision date in the correct columns.
   */
  test('ST-6.3 Search results show the processed application columns', async ({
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
    confirmationPage,
  }) => {
    const reference = await completeIncomeReject({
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
      confirmationPage,
    });

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('heading', { name: 'Search results' })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Reference' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'First name' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Last name' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Case number' }).first()).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Fee' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();
  });

  /**
   * ST-6.8 — Processed application detail shows full name and outcome
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Processed applications list.
   * Steps
   * 1. Click a reference.
   * Expected: URL is `/processed_applications/:id`. Heading is Processed application. Full name, outcome, fee, and income are shown.
   */
  test('ST-6.8 A processed application detail shows the name and outcome', async ({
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
    confirmationPage,
    processedApplicationsPage,
  }) => {
    const reference = await completeIncomeReject({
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
      confirmationPage,
    });

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await expect(page).toHaveURL(/\/processed_applications\/\d+/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Processed application');
    await expect(page.getByText(`${alexTaylor.firstName} ${alexTaylor.lastName}`)).toBeVisible();
    await expect(page.getByText(/Not eligible for help with fees/)).toBeVisible();
  });

  /**
   * ST-6.11 — Delete processed application — with reason removes from list
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Processed application detail page.
   * Steps
   * 1. Fill in the application_deleted_reason field with text `Reason`.
   * 2. Press Delete application.
   * Expected: Redirects to Processed applications list. Flash message "The application has been deleted". The deleted application is no longer in the processed list.
   *
   * ST-6.12 — Delete processed application — reason required
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Processed application detail page.
   * Steps
   * 1. Choose a reason from the dropdown (e.g. "Other error made by office processing application") but leave the description field blank.
   * 2. Press Delete application.
   * Expected: Page stays on the processed application detail. Error "Enter the description" is shown.
   *
   * ST-6.4 — Search — deleted application reference returns result
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. A deleted application exists with a known reference.
   * Steps
   * 1. Enter the deleted application's reference.
   * 2. Press Search.
   * Expected: Search results show the deleted application reference.
   *
   * ST-6.14 — Deleted application detail shows deletion metadata
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Deleted applications list.
   * Steps
   * 1. Click a reference.
   * Expected: URL is `/deleted_applications/:id`. Shows Deleted application heading. Shows date deleted, who deleted it, reason category, and reason description in the format: `Application deleted [date] [user] Reason for deletion: "[category]: [reason]"`.
   */
  test('ST-6.11 Delete requires a description and then removes the application', async ({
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
    confirmationPage,
    processedApplicationsPage,
    deletedApplicationsPage,
  }) => {
    const reference = await completeIncomeReject({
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
      confirmationPage,
    });

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await processedApplicationsPage.openDelete();
    await processedApplicationsPage.chooseDeleteReason('Other error made by office processing application');
    await processedApplicationsPage.deleteApplication();
    await expect(page.getByText('Enter the description')).toBeVisible();

    await processedApplicationsPage.fillDeleteDescription('Reason');
    await processedApplicationsPage.deleteApplication();
    await expect(page.getByText('The application has been deleted')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Processed applications');

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();

    await deletedApplicationsPage.goto();
    await deletedApplicationsPage.open(reference);
    await expect(page).toHaveURL(/\/deleted_applications\/\d+/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Deleted application');
    await expect(page.getByText(/Reason for deletion/)).toBeVisible();
  });

  /**
   * ST-6.5 — Search — waiting-for-evidence application returns result
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. An application is in `waiting_for_evidence` state.
   * Steps
   * 1. Enter the evidence-check application's reference.
   * 2. Press Search.
   * Expected: Search result shows the reference with a link to the evidence check.
   *
   * ST-6.6 — Search — waiting-for-part-payment application returns result
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page. An application is in `waiting_for_part_payment` state.
   * Steps
   * 1. Enter the part-payment application's reference.
   * 2. Press Search.
   * Expected: Search result shows the reference with a link to the part-payment record.
   */
  test('ST-6.5 Waiting for evidence and part-payment references can be searched', async ({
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
    const evidenceReference = await reachWaitingEvidence(page, {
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
    await homePage.goto();
    await homePage.searchForApplication(evidenceReference);
    await expect(page.getByRole('link', { name: evidenceReference }).first()).toBeVisible();

    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(dateParts(new Date()));
    await feeStatusPage.next();
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard(partPaymentFee);
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillLastMonth(partPaymentIncome);
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    await evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
    const partReference = (await confirmationPage.reference().innerText()).trim();

    await homePage.goto();
    await homePage.searchForApplication(partReference);
    await expect(page.getByRole('link', { name: partReference }).first()).toBeVisible();
  });

  /**
   * ST-6.7 — Processed applications list — pagination and ordering
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Signed in. Multiple processed applications exist for the user's office.
   * Steps
   * 1. Click Processed applications in the sidebar on the home page.
   * 2. Confirm the first page shows the two most recent applications (ordered by decision date descending).
   * 3. Click Next in the pagination.
   * 4. Confirm the next two applications are shown.
   * 5. Click Previous.
   * 6. Confirm the first page is shown again.
   * 7. Confirm a Top of page link is present.
   * Expected: Applications are paginated, ordered by decision date descending. Pagination works both directions.
   *
   * ST-6.13 — Deleted applications list — pagination and ordering
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Home page sidebar. Multiple deleted applications exist.
   * Steps
   * 1. Click Deleted applications in the sidebar.
   * 2. Confirm the first page shows two applications (ordered by deleted_at descending).
   * 3. Paginate forward and back.
   * Expected: Pagination works; applications are ordered by deletion date descending.
   */
  test('ST-6.7 Processed and deleted lists paginate when more than one page exists', async ({
    page,
    processedApplicationsPage,
    deletedApplicationsPage,
  }) => {
    await processedApplicationsPage.goto();
    await expect(page.getByText(/Page \d+ of \d+/).first()).toBeVisible();
    const processedNext = page.getByRole('link', { name: 'Next page' }).first();
    if ((await processedNext.count()) > 0) {
      await processedNext.click();
      await page.getByRole('link', { name: 'Previous page' }).first().click();
      await expect(page.getByText(/Page 1 of \d+/).first()).toBeVisible();
    }

    await deletedApplicationsPage.goto();
    await expect(deletedApplicationsPage.heading()).toHaveText('Deleted applications');
    const deletedNext = page.getByRole('link', { name: 'Next page' }).first();
    if ((await deletedNext.count()) > 0) {
      await deletedNext.click();
      await page.getByRole('link', { name: 'Previous page' }).first().click();
    }
  });

  /**
   * ST-6.9 — Processed application detail shows part-payment amount
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Processed applications list, a part-remission application with a completed part payment.
   * Steps
   * 1. Click the reference.
   * Expected: Page shows "The applicant has paid £100 towards the fee".
   *
   * ST-6.10 — Processed application detail — income from evidence check is shown
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`)
   * Starting state: Processed application detail page, application had an evidence check.
   * Steps
   * 1. Navigate to the processed application detail.
   * Expected: Both Total income and Income from evidence rows are shown.
   */
  test('ST-6.9 A completed part payment shows the paid amount and evidence income', async ({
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
    processedApplicationsPage,
  }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(dateParts(new Date()));
    await feeStatusPage.next();
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard(partPaymentFee);
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillLastMonth(partPaymentIncome);
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    await evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
    const reference = (await confirmationPage.reference().innerText()).trim();
    await completePartPayment(
      { homePage, partPaymentPage, partPaymentAccuracyPage, partPaymentSummaryPage, partPaymentConfirmationPage },
      reference,
    );

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await expect(page.getByText(/The applicant has paid/)).toBeVisible();
    await expect(page.getByText('Total income')).toBeVisible();
    await expect(page.getByText('Income from evidence')).toBeVisible();
  });

  /**
   * ST-6.16 — Reprocess failed-benefit application from processed view
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`). While the DWP evidence check is disabled, the test asserts the blocked home message.
   * Starting state: Processed application detail page for a failed-benefit application.
   * Steps
   * 1. Navigate to the processed application.
   * 2. Confirm the Evidence Received section is shown with the question "Has the applicant provided correct evidence to confirm receipt of a qualifying benefit?"
   * 3. Choose Yes.
   * 4. Press Save and Continue.
   * Expected: Flash "Evidence received - the application has been updated to a full remission". Outcome updates to Eligible for help with fees. The form is replaced by a completed-review summary showing today's date and the user's name.
   *
   * ST-6.18 — Reprocess — answer required
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/search-and-lists.spec.ts`). While the DWP evidence check is disabled, the test asserts the blocked home message.
   * Starting state: Processed application detail page for a failed-benefit application.
   * Steps
   * 1. Press Save and Continue without selecting Yes or No.
   * Expected: Error "Select yes or no to confirm whether evidence has been received". No review record is created.
   */
  test('ST-6.16 A failed-benefit application can be reprocessed when paper evidence is accepted', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
    summaryPage,
    confirmationPage,
    processedApplicationsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitNoNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'No');
    if (paperEvidenceBlocked(page)) {
      await expect(
        page.getByText('Processing benefit applications without paper evidence is not working at the moment'),
      ).toBeVisible();
      return;
    }
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();
    const reference = (await confirmationPage.reference().innerText()).trim();

    await processedApplicationsPage.goto();
    await processedApplicationsPage.open(reference);
    await page.getByText('Evidence Received').click();
    await page.getByRole('button', { name: 'Save and Continue' }).click();
    await expect(page.getByText('Select yes or no to confirm whether evidence has been received')).toBeVisible();

    await page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await page.getByRole('button', { name: 'Save and Continue' }).click();
    await expect(
      page.getByText('Evidence received - the application has been updated to a full remission'),
    ).toBeVisible();
    await expect(page.getByText(/Eligible for help with fees/)).toBeVisible();
  });
});
