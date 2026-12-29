// spec: specs/staff/paper/paper-application.md

import { test, expect } from '@fixtures/fixtures';
import {
  continueToSummary,
  reachApplicationDetails,
  reachBenefits,
  reachChildren,
  reachDeclaration,
  reachIncome,
  reachSavings,
  reachSummary,
  startPaperApplication,
  submitFeeStatus,
  submitPersonalDetails,
  applicationId,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, litigationFriend, monthsAgo, standardFee } from '@support/testData';

const applicantName = `${alexTaylor.firstName} ${alexTaylor.lastName}`;

test.describe('Paper application after Start now', { tag: ['@e2e'] }, () => {
  test.describe.configure({ timeout: 1_800_000 });

  /**
   * PAPER-01 — Start now opens Date received and fee status
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Open `/` while signed in.
   * 2. In Process a paper application, press Start now.
   *
   * Expected
   *
   * - The browser leaves `/`.
   * - The URL matches `/applications/{id}/fee_status`.
   * - The heading is Date received and fee status.
   * - The form asks for the date application received and In question 4, has the fee already been paid? with Yes and No.
   * - Next is present.
   *
   * Failure
   *
   * - The URL is `/applications/{id}/personal_informations`. That means `band_calculation` is off and the rest of this plan's happy path does not apply.
   * - Start now is missing.
   *
   * ST-2.1 — Start now opens Date received and fee status
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Signed in as staff user, home page.
   * Steps
   * 1. Press Start now under Process a paper application.
   * Expected: URL matches `/applications/:id/fee_status`. Heading is Date received and fee status. Form asks for the date received and In question 4, has the fee already been paid? (Yes/No). Next is present.
   */
  test('PAPER-01 Start now opens Date received and fee status', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);

    await expect(page).not.toHaveURL('/');
    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(feeStatusPage.heading()).toHaveText('Date received and fee status');
    await expect(page.getByRole('group', { name: 'Date application received' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'In question 4, has the fee already been paid?' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  });

  /**
   * PAPER-02 — Fee status rejects an empty form
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Press Start now.
   * 2. Press Next without entering anything.
   *
   * Expected
   *
   * - The page stays on Date received and fee status.
   * - An error summary is shown.
   * - Messages include "Enter the date in this format DD/MM/YYYY" and "Enter if the fee has already been paid".
   *
   * ST-2.2 — Fee status rejects an empty form
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Date received and fee status page.
   * Steps
   * 1. Press Next without entering anything.
   * Expected: Page stays on fee status. Error summary includes "Enter the date in this format DD/MM/YYYY" and "Enter if the fee has already been paid".
   */
  test('PAPER-02 Fee status rejects an empty form', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.next();

    await expect(page).toHaveURL(feeStatusPage.path);
    const errors = feeStatusPage.errorSummary();
    await expect(errors).toBeVisible();
    await expect(errors).toContainText('Enter the date in this format DD/MM/YYYY');
    await expect(errors).toContainText('Enter if the fee has already been paid');
  });

  /**
   * PAPER-03 — Fee status continues to Personal details
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Press Start now.
   * 2. Enter today's date received and No for the fee already paid.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL matches `/applications/{id}/personal_informations`.
   * - The heading is Personal details.
   * - Title is not shown.
   * - The form shows First and middle names, Last name, Date of birth (Day, Month, Year), National Insurance number, Home Office reference number, and marital status Single / Married or living with someone.
   * - There is no postcode field.
   * - The aside Before you start is visible, including the checks that the applicant is not on legal aid, not a vexatious litigant, and not a company or charity.
   *
   * ST-2.3 — Fee status with No continues to Personal details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Date received and fee status page.
   * Steps
   * 1. Enter today's date (DD/MM/YYYY format).
   * 2. Choose No for the fee already paid question.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/personal_informations`. Heading is Personal details. Title field is not shown. Form shows First and middle names, Last name, Date of birth, National Insurance number, Home Office reference number, and marital status (Single / Married or living with someone). No postcode field.
   */
  test('PAPER-03 Fee status continues to Personal details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.heading()).toHaveText('Personal details');
    await expect(page.getByLabel('Title', { exact: true })).toHaveCount(0);
    await expect(page.getByLabel('First and middle names')).toBeVisible();
    await expect(page.getByLabel('Last name', { exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Date of birth' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /National Insurance number/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /Home Office reference number/ })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Single' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Married or living with someone' })).toBeVisible();
    await expect(page.getByLabel(/postcode/i)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Before you start' })).toBeVisible();
    await expect(page.getByText('receiving legal aid')).toBeVisible();
    await expect(page.getByText('a vexatious litigant, or bound by an order')).toBeVisible();
    await expect(page.getByText('a company, charity or not for profit organisation')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  });

  /**
   * PAPER-04 — Personal details rejects an empty form
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Personal details as in PAPER-03.
   * 2. Press Next without entering anything.
   *
   * Expected
   *
   * - The page stays on Personal details.
   * - An error summary is shown.
   * - Messages include "Enter the applicant's last name", "Enter the applicant's first name", "Enter a valid date of birth", and a prompt to select marital status.
   *
   * ST-2.8 — Personal details rejects an empty form
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Press Next without entering anything.
   * Expected: Page stays on Personal details. Errors include "Enter the applicant's last name", "Enter the applicant's first name", "Enter a valid date of birth", and a marital-status prompt.
   */
  test('PAPER-04 Personal details rejects an empty form', async ({ page, homePage, feeStatusPage, personalDetailsPage }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.next();

    await expect(page).toHaveURL(personalDetailsPage.path);
    const errors = personalDetailsPage.errorSummary();
    await expect(errors).toBeVisible();
    await expect(errors).toContainText("Enter the applicant's last name");
    await expect(errors).toContainText("Enter the applicant's first name");
    await expect(errors).toContainText('Enter a valid date of birth');
    await expect(errors).toContainText('Select a marital status');
  });

  /**
   * PAPER-05 — Last name must be at least two characters
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Personal details.
   * 2. Enter a one-letter last name, a valid first name, a date of birth for someone over 16, and Single.
   * 3. Press Next.
   *
   * Expected
   *
   * - The page stays on Personal details.
   * - The error is "Last name is too short (minimum is 2 characters)".
   *
   * ST-2.9 — Last name must be at least two characters
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Enter a one-letter last name.
   * 2. Enter a valid first name, date of birth, and choose Single.
   * 3. Press Next.
   * Expected: Error "Last name is too short (minimum is 2 characters)".
   */
  test('PAPER-05 Last name must be at least two characters', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
  }) => {
    await submitPersonalDetails({ homePage, feeStatusPage, personalDetailsPage }, { ...alexTaylor, lastName: 'T' });

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.errorSummary()).toContainText(
      'Last name is too short (minimum is 2 characters)',
    );
  });

  /**
   * PAPER-06 — Applicant cannot be under 16
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Personal details.
   * 2. Enter a first name, a last name of at least two characters, a date of birth in the future, and Single.
   * 3. Press Next.
   *
   * Expected
   *
   * - The page stays on Personal details.
   * - The date of birth error says the applicant's date of birth cannot be in the future.
   *
   * ST-2.10 — Applicant must be 16 or older
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Enter a future date of birth.
   * 2. Enter valid first and last names and choose Single.
   * 3. Press Next.
   * Expected: Error about date of birth not being in the future (or the applicant being too young).
   */
  test('PAPER-06 Applicant cannot be under 16', async ({ page, homePage, feeStatusPage, personalDetailsPage }) => {
    // The form rejects a future date of birth. A past date under 16 is accepted.
    const nextYear = String(new Date().getFullYear() + 1);
    await submitPersonalDetails(
      { homePage, feeStatusPage, personalDetailsPage },
      {
        ...alexTaylor,
        day: '1',
        month: '1',
        year: nextYear,
      },
    );

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.errorSummary()).toContainText(
      "Applicant's date of birth cannot be in the future",
    );
  });

  /**
   * PAPER-07 — Home Office reference format
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Personal details.
   * 2. Fill the required personal details with Single and a Home Office reference that is not `L1234567`, `L1234567/1`, `1111-2222-3333-4444`, or `1111-2222-3333-4444/1`.
   * 3. Press Next.
   *
   * Expected
   *
   * - The page stays on Personal details.
   * - The Home Office reference error asks for the number in the correct format.
   * - Leaving the Home Office reference blank is allowed and continues to Application details.
   *
   * ST-2.11 — Home Office reference format is validated
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Fill in valid first name, last name, date of birth.
   * 2. Choose Single.
   * 3. Enter an invalid Home Office reference (e.g. `INVALID123`).
   * 4. Press Next.
   * Expected: Error about the Home Office reference format. Valid formats include `L1234567`, `L1234567/1`, `1111-2222-3333-4444`, `1111-2222-3333-4444/1`.
   *
   * ST-2.12 — Blank Home Office reference is allowed
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Fill valid first name, last name, date of birth.
   * 2. Choose Single.
   * 3. Leave Home Office reference blank.
   * 4. Press Next.
   * Expected: URL is `/applications/:id/details`. Application details page loads without a Home Office reference error.
   */
  test('PAPER-07 Home Office reference format', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, hoNumber: 'NOT-VALID' });
    await personalDetailsPage.next();

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.errorSummary()).toContainText(
      'Enter a Home Office reference number in the correct format',
    );

    await page.getByRole('textbox', { name: /Home Office reference number/ }).fill('');
    await personalDetailsPage.next();
    await expect(page).toHaveURL(applicationDetailsPage.path);
  });

  /**
   * PAPER-08 — Single applicant continues to Application details
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Personal details.
   * 2. Enter the seeded Faker applicant: first name, last name, a date of birth between 25 and 55, and a valid National Insurance number. Leave Home Office reference blank and choose Single.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/details`.
   * - The heading is Application details.
   * - The page asks for the fee in pounds, a jurisdiction, the form number, and the case number.
   * - Date received is not on this page.
   * - Case detail offers This is a probate case, collapsed until ticked. This is a refund case is not on this page.
   * - There is no partner page in between.
   *
   * ST-2.13 — Single applicant goes directly to Application details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Fill in valid personal details.
   * 2. Choose Single.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/details`. Heading is Application details. No partner page in between. Date received is not on this page (it was entered on fee status).
   */
  test('PAPER-08 Single applicant continues to Application details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });

    await expect(page).toHaveURL(applicationDetailsPage.path);
    await expect(applicationDetailsPage.heading()).toHaveText('Application details');
    await expect(page.getByRole('group', { name: 'Date application received' })).toHaveCount(0);
    await expect(page.getByLabel('How much is the court or tribunal fee?')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Select jurisdiction' })).toBeVisible();
    await expect(page.getByLabel('Form number')).toBeVisible();
    await expect(page.getByLabel('Case number')).toBeVisible();
    await expect(applicationDetailsPage.probateCase()).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'This is a refund case' })).toHaveCount(0);
    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(page).not.toHaveURL(/partner_informations/);
  });

  /**
   * PAPER-09 — Married applicant continues to partner details
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Repeat PAPER-08, choosing Married or living with someone instead of Single.
   *
   * Expected
   *
   * - The next page is partner details (`/applications/{id}/partner_informations`).
   * - The heading is Personal details, and the form shows Partner's details.
   * - Application details is not the next page.
   *
   * ST-2.14 — Married applicant goes to Partner details first
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Personal details page.
   * Steps
   * 1. Fill in valid personal details.
   * 2. Choose Married or living with someone.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/partner_informations`. Heading is Personal details with a Partner's details sub-heading. Application details page is not next.
   */
  test('PAPER-09 Married applicant continues to partner details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
  }) => {
    await submitPersonalDetails(
      { homePage, feeStatusPage, personalDetailsPage },
      { ...alexTaylor, married: true },
    );

    await expect(page).toHaveURL(partnerDetailsPage.path);
    await expect(partnerDetailsPage.heading()).toHaveText('Personal details');
    await expect(page.getByRole('group', { name: "Partner's details" })).toBeVisible();
    await expect(page).not.toHaveURL(/\/details$/);
  });

  /**
   * PAPER-10 — Application details rejects an empty form
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Application details as in PAPER-08.
   * 2. Press Next without entering anything.
   *
   * Expected
   *
   * - The page stays on Application details.
   * - Errors cover the fee ("Enter a court or tribunal fee"), jurisdiction ("You must select a jurisdiction"), and form number ("Enter a valid form number").
   * - There is no date-received error, because that date was entered on fee status.
   * - A blank case number is allowed.
   *
   * ST-2.17 — Application details rejects an empty form
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Application details page (arrived via single applicant).
   * Steps
   * 1. Press Next without entering anything.
   * Expected: Errors for fee ("Enter a court or tribunal fee"), jurisdiction ("You must select a jurisdiction"), and form number ("Enter a valid form number"). No date-received error.
   */
  test('PAPER-10 Application details rejects an empty form', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });
    await applicationDetailsPage.next();

    await expect(page).toHaveURL(applicationDetailsPage.path);
    const errors = applicationDetailsPage.errorSummary();
    await expect(errors).not.toContainText('Enter the date in this format DD/MM/YYYY');
    await expect(errors).toContainText('Enter a court or tribunal fee');
    await expect(errors).toContainText('You must select a jurisdiction');
    await expect(errors).toContainText('Enter a valid form number');
    await expect(errors).not.toContainText('Enter the case number');
  });

  /**
   * PAPER-11 — Probate section stays hidden until selected
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Application details.
   * 2. Confirm the deceased name and date of death are not visible.
   * 3. Tick This is a probate case.
   *
   * Expected
   *
   * - Ticking probate reveals deceased name and date of death.
   * - Unticking hides those fields again.
   *
   * ST-2.18 — Probate section stays hidden until ticked
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Application details page.
   * Steps
   * 1. Confirm deceased name and date of death are not visible.
   * 2. Tick This is a probate case.
   * 3. Confirm fields appear.
   * 4. Untick This is a probate case.
   * Expected: Ticking reveals deceased name and date of death. Unticking hides them again.
   */
  test('PAPER-11 Probate section stays hidden until selected', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });

    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(applicationDetailsPage.dateOfDeath()).toBeHidden();

    await applicationDetailsPage.probateCase().check();
    await expect(applicationDetailsPage.deceasedName()).toBeVisible();
    await expect(applicationDetailsPage.dateOfDeath()).toBeVisible();
    await applicationDetailsPage.probateCase().uncheck();
    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(applicationDetailsPage.dateOfDeath()).toBeHidden();

    await expect(page).toHaveURL(applicationDetailsPage.path);
  });

  /**
   * PAPER-12 — Fee under the approval threshold continues to Savings and investments
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Application details.
   * 2. Enter fee `100.00`, the office's jurisdiction, form number `N1`, and case number `CASE123`.
   * 3. Leave probate unticked.
   * 4. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/savings_investments`.
   * - The heading is Savings and investments.
   * - The question is "In question 8, how much do they have in savings and investments?" with Less than £4,250, Between £4,250 and £15,999, and £16,000 or more.
   * - There is no manager-approval page. The threshold is £10,000.01.
   *
   * ST-2.20 — Fee under £10,000.01 continues to Savings and investments
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Application details page.
   * Steps
   * 1. Enter fee `100.00`, choose the office's jurisdiction, form number `N1`, and case number `CASE123`.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/savings_investments`. Heading is Savings and investments. Options: Less than £4,250, Between £4,250 and £15,999, and £16,000 or more.
   */
  test('PAPER-12 Fee under the approval threshold continues to Savings and investments', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    feeApprovalPage,
  }) => {
    await reachSavings({ homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage }, standardFee);

    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(savingsInvestmentsPage.heading()).toHaveText('Savings and investments');
    await expect(page.getByText('In question 8, how much do they have in savings and investments?')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Less than £4,250' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Between £4,250 and £15,999' })).toBeVisible();
    await expect(page.getByRole('radio', { name: '£16,000 or more' })).toBeVisible();
    await expect(page).not.toHaveURL(feeApprovalPage.path);
  });

  /**
   * PAPER-13 — Fee at the approval threshold asks for a manager
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Application details and enter the same values as PAPER-12, with fee `10000.01`.
   * 2. Press Next.
   *
   * Expected
   *
   * - The next page asks for fee manager approval (manager name) before savings.
   * - A fee of `10000.00` does not open that page.
   *
   * ST-2.21 — Fee at or above £10,000.01 asks for manager approval before savings
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Application details page.
   * Steps
   * 1. Enter fee `10000.01`, choose the jurisdiction, form number `N1`.
   * 2. Press Next.
   * Expected: A manager approval page appears before savings. A fee of `10000.00` does not trigger this page.
   */
  test('PAPER-13 Fee at the approval threshold asks for a manager', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    feeApprovalPage,
  }) => {
    await reachSavings(
      { homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage },
      '10000.01',
    );
    await expect(page).toHaveURL(feeApprovalPage.path);
    await expect(feeApprovalPage.heading()).toHaveText('Ask a manager');
    await expect(page.getByText('more than £10,000')).toBeVisible();

    await reachSavings(
      { homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage },
      '10000.00',
    );
    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(page).not.toHaveURL(feeApprovalPage.path);
  });

  /**
   * PAPER-14 — Refund paid more than 3 months ago needs discretion
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Press Start now.
   * 2. Enter today's date received, Yes for the fee already paid, and a date fee paid more than 3 months ago.
   * 3. Choose No for Delivery Manager discretion applied?
   * 4. Press Next.
   *
   * Expected
   *
   * - The page stays on Date received and fee status.
   * - The error is "This application cannot be processed unless Delivery Manager discretion is applied".
   * - Discretion Yes, with a manager name and reason, is what lets that refund continue.
   *
   * ST-2.6 — Refund paid more than 3 months ago shows Delivery Manager discretion
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Date received and fee status page.
   * Steps
   * 1. Enter today's date received.
   * 2. Choose Yes for fee already paid.
   * 3. Enter a date fee paid more than 3 months ago.
   * 4. Press Next.
   * Expected: The page renders a Delivery Manager discretion applied? question. Choosing No and pressing Next shows the error "This application cannot be processed unless Delivery Manager discretion is applied". Page stays on fee status.
   */
  test('PAPER-14 Refund paid more than 3 months ago needs discretion', async ({
    page,
    homePage,
    feeStatusPage,
  }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.markRefund(dateParts(monthsAgo(4)));
    // Discretion is shown only when the fee was paid more than 3 months before the date received.
    await expect(feeStatusPage.discretionApplied()).toBeVisible();
    await feeStatusPage.chooseDiscretionNo();
    await feeStatusPage.next();

    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(feeStatusPage.errorSummary()).toContainText(
      'This application cannot be processed unless Delivery Manager discretion is applied',
    );
  });

  /**
   * PAPER-15 — Savings under £4,250 continues to Benefits
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Savings and investments via PAPER-12.
   * 2. Choose Less than £4,250.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/:id/benefits`.
   * - The heading is Benefits the applicant is receiving.
   * - The question is "Is the applicant receiving one of these benefits?" with Yes and No.
   * - The guidance lists income-based JSA, income-related ESA, and Income Support.
   *
   * ST-2.24 — Savings under £4,250 continues to Benefits
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Savings and investments page.
   * Steps
   * 1. Choose Less than £4,250.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/benefits`. Heading is Benefits the applicant is receiving. Question: "Is the applicant receiving one of these benefits?" (Yes / No). Guidance lists income-based JSA, income-related ESA, and Income Support.
   */
  test('PAPER-15 Savings under £4,250 continues to Benefits', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
  }) => {
    await reachBenefits({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
    });

    await expect(page).toHaveURL(benefitsPage.path);
    await expect(benefitsPage.heading()).toHaveText('Benefits the applicant is receiving');
    await expect(page.getByText('Is the applicant receiving one of these benefits?')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await expect(page.getByText("Income-based Jobseeker's Allowance")).toBeVisible();
    await expect(page.getByText('Income-related Employment and Support Allowance')).toBeVisible();
    await expect(page.getByText('Income Support', { exact: true })).toBeVisible();
  });

  /**
   * PAPER-16 — Savings question is required
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Savings and investments.
   * 2. Press Next without choosing an amount.
   *
   * Expected
   *
   * - The page stays on Savings and investments and shows an error for the savings question.
   *
   * ST-2.23 — Savings question is required
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Savings and investments page.
   * Steps
   * 1. Press Next without selecting any amount.
   * Expected: Page stays on savings and shows an error for the savings question.
   */
  test('PAPER-16 Savings question is required', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
  }) => {
    await reachSavings({ homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage });
    await savingsInvestmentsPage.next();

    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(savingsInvestmentsPage.errorSummary()).toContainText('Please answer the savings question');
  });

  /**
   * PAPER-17 — No benefits continues to Children
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Benefits via PAPER-15.
   * 2. Choose No.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/dependents`.
   * - The heading is Children.
   * - The question is "In question 11, does the applicant financially support any children?" with No and Yes.
   * - Choosing Yes reveals Children aged 0 to 13 years and Children aged 14+ years.
   *
   * ST-2.28 — Benefits No continues to Children
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Benefits page.
   * Steps
   * 1. Choose No.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/dependents`. Heading is Children. Question: "In question 11, does the applicant financially support any children?" (No / Yes).
   *
   * ST-2.29 — Children page — Yes reveals age-band fields
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Children page.
   * Steps
   * 1. Choose Yes.
   * Expected: Fields for Children aged 0 to 13 years and Children aged 14+ years are revealed.
   */
  test('PAPER-17 No benefits continues to Children', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
  }) => {
    await reachChildren({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
    });

    await expect(page).toHaveURL(childrenPage.path);
    await expect(childrenPage.heading()).toHaveText('Children');
    await expect(
      page.getByText('In question 11, does the applicant financially support any children?'),
    ).toBeVisible();
    await expect(page.getByLabel('Children aged 0 to 13 years')).toBeHidden();
    await childrenPage.chooseYes();
    await expect(page.getByLabel('Children aged 0 to 13 years')).toBeVisible();
    await expect(page.getByLabel('Children aged 14+ years')).toBeVisible();
  });

  /**
   * PAPER-18 — Yes to benefits does not open the children page
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Benefits with a National Insurance number stored on the applicant.
   * 2. Choose Yes.
   * 3. Press Next.
   *
   * Expected
   *
   * - The app runs the DWP benefit check.
   * - The next page is Declaration and statement of truth, or the paper-evidence override page when the check result may be overridden.
   * - It is not the Children page.
   * - With the DWP checker offline, Yes goes to the paper-evidence override page instead of calling DWP.
   *
   * ST-2.31 — Benefits Yes runs DWP check and skips Children
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`, `tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Benefits page, applicant has a valid National Insurance number.
   * Steps
   * 1. Choose Yes.
   * 2. Press Next (DWP checker must be online).
   * Expected: The app calls DWP. Next page is either Declaration and statement of truth (DWP passed) or the paper-evidence override page (DWP failed or checker offline). The Children page is not shown.
   */
  test('PAPER-18 Yes to benefits does not open the children page', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
  }) => {
    await reachBenefits({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
    });
    await benefitsPage.chooseYes();
    await benefitsPage.next();

    await expect(page).not.toHaveURL(childrenPage.path);
    await expect(page).toHaveURL(/\/applications\/\d+\/(declaration|benefit_override\/paper_evidence)$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      /Declaration and statement of truth|Evidence of benefits/,
    );
  });

  /**
   * PAPER-19 — Income with no children continues to the declaration
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Children via PAPER-17.
   * 2. Choose No and press Next.
   * 3. Choose Wages before tax and National Insurance are taken off and press Next.
   * 4. Enter income `800`, choose Last calendar month, and press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/declaration`.
   * - The heading is Declaration and statement of truth.
   *
   * ST-2.37 — Income amount continues to Declaration
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Income page.
   * Steps
   * 1. Enter income `800`.
   * 2. Choose Last calendar month.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/declaration`. Heading is Declaration and statement of truth.
   */
  test('PAPER-19 Income with no children continues to the declaration', async ({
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
  }) => {
    await reachDeclaration({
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

    await expect(page).toHaveURL(declarationPage.path);
    await expect(declarationPage.heading()).toHaveText('Declaration and statement of truth');
  });

  /**
   * PAPER-20 — Declaration signed by the applicant continues to Check details
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach the declaration via PAPER-19.
   * 2. Choose Applicant.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/summary`.
   * - The heading is Check details.
   * - The summary includes the personal details, application details, savings answer, benefits answer, and income just entered.
   *
   * ST-2.39 — Declaration signed by Applicant goes to Check details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Declaration page.
   * Steps
   * 1. Choose Applicant.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/summary`. Heading is Check details. Summary includes personal details, application details, savings, benefits, and income.
   */
  test('PAPER-20 Declaration signed by the applicant continues to Check details', async ({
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

    await expect(page).toHaveURL(summaryPage.path);
    await expect(summaryPage.heading()).toHaveText('Check details');
    await expect(page.getByRole('heading', { name: 'Personal details', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application details', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Savings and investments', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Benefits', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Income', level: 2 })).toBeVisible();
    await expect(page.getByText(applicantName)).toBeVisible();
    await expect(page.getByText('N1')).toBeVisible();
    await expect(page.getByText('CASE123')).toBeVisible();
    await expect(page.getByText('800')).toBeVisible();
  });

  /**
   * PAPER-21 — Children page rejects a blank submit
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Children.
   * 2. Press Next without answering the children question.
   *
   * Expected
   *
   * - The page stays on Children and shows "You must answer the dependent children question".
   *
   * ST-2.30 — Children page rejects blank submission
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Children page.
   * Steps
   * 1. Press Next without selecting Yes or No.
   * Expected: Error "You must answer the dependent children question".
   */
  test('PAPER-21 Children page rejects a blank submit', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
  }) => {
    await reachChildren({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
    });
    await childrenPage.next();

    await expect(page).toHaveURL(childrenPage.path);
    await expect(childrenPage.errorSummary()).toContainText('You must answer the dependent children question');
  });

  /**
   * PAPER-22 — Income page rejects a blank submit
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Income after choosing wages.
   * 2. Press Next without entering an amount or a period.
   *
   * Expected
   *
   * - The page stays on Income.
   * - Errors include "Enter the total monthly income" and "Select last calendar month or average for the last three months".
   *
   * ST-2.36 — Income page rejects blank submission
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Income page.
   * Steps
   * 1. Press Next without entering an amount or period.
   * Expected: Errors include "Enter the total monthly income" and "Select last calendar month or average for the last three months".
   */
  test('PAPER-22 Income page rejects a blank submit', async ({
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
  }) => {
    await reachIncome({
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
    await incomePage.next();

    await expect(page).toHaveURL(incomePage.path);
    const errors = incomePage.errorSummary();
    await expect(errors).toContainText('Enter the total monthly income');
    await expect(errors).toContainText('Select last calendar month or average for the last three months');
  });

  /**
   * PAPER-23 — Statement of truth signed by the applicant
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Open Declaration and statement of truth.
   * 2. Choose the applicant as the person who signed.
   * 3. Press Next.
   *
   * Expected
   *
   * - The URL is `/applications/{id}/summary`.
   * - Choosing a litigation friend or a legal representative instead opens Representative details (`/applications/{id}/representative`) and only then Check details.
   * - Pressing Next with nobody selected stays on the declaration page.
   *
   * ST-2.38 — Declaration requires who signed — blank stays on page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Declaration page.
   * Steps
   * 1. Press Next without selecting who signed.
   * Expected: Page stays on declaration and shows an error.
   *
   * ST-2.39 — Declaration signed by Applicant goes to Check details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Declaration page.
   * Steps
   * 1. Choose Applicant.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/summary`. Heading is Check details. Summary includes personal details, application details, savings, benefits, and income.
   *
   * ST-2.40 — Declaration signed by Litigation friend inserts Representative details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Declaration page.
   * Steps
   * 1. Choose Litigation friend.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/representative`. Heading is Representative details. Form collects the representative's first name, last name, and organisation. Submitting those fields then opens Check details.
   */
  test('PAPER-23 Statement of truth signed by the applicant', async ({
    page,
    homePage,
    declarationPage,
    representativePage,
    summaryPage,
  }) => {
    await startPaperApplication(homePage);
    await declarationPage.open(applicationId(page));
    await declarationPage.next();
    await expect(page).toHaveURL(declarationPage.path);
    await expect(declarationPage.errorSummary()).toContainText(
      'You must select who signed declaration and statement of truth',
    );

    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await expect(page).toHaveURL(summaryPage.path);

    await startPaperApplication(homePage);
    await declarationPage.open(applicationId(page));
    await declarationPage.chooseLitigationFriend();
    await declarationPage.next();
    await expect(page).toHaveURL(representativePage.path);
    await expect(representativePage.heading()).toHaveText('Representative details');
    await representativePage.fillNames(litigationFriend.firstName, litigationFriend.lastName);
    await representativePage.next();
    await expect(page).toHaveURL(summaryPage.path);
  });

  /**
   * PAPER-24 — Check details completes the application
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. Reach Check details via PAPER-20.
   * 2. Submit the page (the complete action, not a Change link).
   *
   * Expected
   *
   * - Completing a full income remission opens HMRC evidence checking at `/evidence_checks/{id}/hmrc/new`.
   * - The heading is `{reference} - For HMRC income checking`.
   * - The home page Find an application search can find that reference afterwards.
   *
   * ST-2.43 — Completing an income application opens HMRC evidence checking
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Check details page, full income remission application.
   * Steps
   * 1. Press Complete processing (or the submit button on Check details).
   * Expected: URL is `/evidence_checks/:id/hmrc/new`. Heading includes the reference (e.g. `PA26-000001 – For HMRC income checking`). Home-page Search finds that reference.
   *
   * ST-4.16 — HMRC income checking page renders with reference in heading
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: A completed income-remission application has been created.
   * Steps
   * 1. After completing a full income remission application, observe the page.
   * Expected: URL is `/evidence_checks/:id/hmrc/new`. Heading contains the staff reference (e.g. `PA26-000001 – For HMRC income checking`).
   */
  test('PAPER-24 Check details completes the application', async ({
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

    // This branch sends a completed income application to HMRC evidence checking
    // instead of the paper confirmation panel.
    await expect(page).toHaveURL(/\/evidence_checks\/\d+\/hmrc\/new$/);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toContainText('For HMRC income checking');
    const reference = (await heading.innerText()).split(' - ')[0].trim();
    expect(reference.length).toBeGreaterThan(0);

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();
  });

  /**
   * PAPER-25 — Change links return to the earlier page
   * Plan: specs/staff/paper/paper-application.md
   * Steps
   *
   * 1. On Check details, use the change link for the applicant's last name.
   * 2. Change the last name and press Next until Check details is shown again.
   *
   * Expected
   *
   * - The change link opens Personal details for the same application id.
   * - The summary shows the new last name.
   * - The application is not given a reference until PAPER-24 is completed.
   *
   * ST-2.42 — Check details — Change links return to earlier page
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`)
   * Starting state: Check details page.
   * Steps
   * 1. Click the Change link beside Last name.
   * 2. Edit the last name and press Next until Check details is shown again.
   * Expected: The change link opens Personal details for the same application. The updated last name appears on Check details. No reference is issued until the application is completed.
   */
  test('PAPER-25 Change links return to the earlier page', async ({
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
  }) => {
    const journey = {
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
    };
    await reachSummary(journey);
    const id = applicationId(page);

    await summaryPage.changeFullName();
    await expect(page).toHaveURL(personalDetailsPage.path);
    await page.getByLabel('Last name', { exact: true }).fill('Jordan');
    await personalDetailsPage.next();
    await continueToSummary(journey);

    await expect(page).toHaveURL(new RegExp(`/applications/${id}/summary$`));
    await expect(page.getByText(`${alexTaylor.firstName} Jordan`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application complete' })).toHaveCount(0);
  });
});
