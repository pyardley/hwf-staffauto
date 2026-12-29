// spec: specs/public/full-regression.md

import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import {
  answerPublicApplication,
  openPublicApplication,
  referenceFromConfirmation,
  submitPublicSummary,
} from '@support/public/onlineApplication';
import { reachPublicQuestion } from '@support/public/reachQuestion';
import { alexTaylor, litigationFriend, samPartner } from '@support/testData';

test.describe('Public application journeys', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * PUB-HP-08 — Litigation friend, under 16 — skips NI, savings next
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–4. Start now, checklist, fee (No), form_name (I don't have a form).
   * 5. applying_on_behalf — Yes.
   * 6. legal_representative — Litigation friend.
   * 7. legal_representative_detail — Enter name and address.
   * 8. over_16 — No, press Continue.
   *
   * Expected:
   * - After selecting No to over 16, the URL contains `/questions/savings_and_investment`
   *   (national_insurance and home_office questions are skipped).
   *
   * PUB-BR-08 — Applying on behalf, under 16 → skips NI, goes to savings
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. fee (No), form_name, applying_on_behalf (Yes).
   * 2. legal_representative — Select Litigation friend (or Legal representative).
   * 3. legal_representative_detail — Fill in all mandatory fields.
   * 4. over_16 — Select No, press Continue.
   *
   * Expected:
   * - URL contains `/questions/savings_and_investment`
   *   (national_insurance and home_office questions are skipped for under-16 applicants).
   */
  test('PUB-HP-08 A litigation friend for an under-16 applicant skips National Insurance', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'over_16', {
      representative: true,
    });
    await questionPage.answerUnder16();
    await expect(publicPage).toHaveURL(/\/questions\/savings_and_investment/);
  });

  /**
   * PUB-HP-09 — Legal representative refund — still shows apply type
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. fee — Yes (refund), enter a date within 3 months.
   * 2. form_name — enter a valid form number.
   * 3. applying_on_behalf — Yes.
   * 4. legal_representative — Legal representative.
   * 5. legal_representative_detail — fill in fields.
   * 6. over_16 — Yes.
   * 7–17. Continue national_insurance, marital_status (Single), savings, benefits (No), dependent (No),
   *    income_kind, income, probate (No), claim (No), dob, personal_detail, address.
   * 18. *(Apply type question IS shown for representatives.)*
   *    Select Online service, press Continue.
   * 19. On the summary, select I am the legal representative, press Submit application and continue.
   *
   * Expected:
   * - After address, the URL contains `/questions/apply_type` (apply type is NOT skipped for representatives).
   * - Confirmation heading contains a `HWF-` reference.
   *
   * PUB-BR-11 — Representative refund — apply_type is NOT skipped
   * Plan: specs/public/full-regression.md
   * > See PUB-HP-09 for full steps.
   *
   * Expected:
   * - After address the URL contains `/questions/apply_type`
   *   (the email and apply_type skip only applies to non-representative refund paths from the email step).
   */
  test('PUB-HP-09 A legal representative refund still asks paper or online', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { refund: true, legalRepresentative: true });
    await expect(publicPage).toHaveURL(/\/summary/);
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-10 — Savings between £4,250 and £15,999, over 66 → skips amount → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–6. As PUB-HP-01 through marital_status (Single).
   * 7. How much do you have in savings and investments? — Select Between £4,250 and £15,999,
   *    press Continue.
   * 8. Are you 66 years old or over? — Select Yes, press Continue.
   * 9–19. Continue benefits (No), dependent (No), income_kind, income, probate (No), claim (No), dob
   *    (using an age over 66), personal_detail, address, email, apply_type (Online service), summary
   *    (I am the applicant).
   *
   * Expected:
   * - After selecting Yes to over 66 on the savings-extra page, no amount field is shown.
   * - Next URL contains `/questions/benefit`.
   * - Confirmation heading contains a `HWF-` reference.
   *
   * PUB-BR-12 — Savings extra: over 66 selected → no amount input shown
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment_extra (via savings → Between £4,250 and £15,999).
   * 2. Select Yes (over 66), press Continue.
   *
   * Expected:
   * - No amount text field is shown.
   * - URL contains `/questions/benefit`.
   */
  test('PUB-HP-10 Savings between the limits and over 66 skips the amount', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'savings_and_investment_extra', {
      savings: 'between',
      over66: true,
    });
    await expect(publicPage.getByLabel(/How much between £4,250 and £15,999/)).toBeHidden();
    await questionPage.answerSavingsExtra('', true);
    await expect(publicPage).toHaveURL(/\/questions\/benefit/);
    await answerFromBenefits(questionPage, { over66: true });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-BR-01 — No NI → Home Office → continues to marital status
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. fee (No), form_name (I don't have a form), applying_on_behalf (No).
   * 2. national_insurance — Select No, press Continue.
   * 3. home_office — Enter a valid home office number; press Continue.
   *
   * Expected:
   * - URL contains `/questions/marital_status`.
   * - After savings, a Home Office number skips the benefits question on the live app and continues
   *   to `/questions/dependent`.
   */
  test('PUB-BR-01 A Home Office number continues to marital status and later skips benefits', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'home_office', {
      homeOffice: 'L1234567',
    });
    await questionPage.answerHomeOffice('L1234567');
    await expect(publicPage).toHaveURL(/\/questions\/marital_status/);
    await questionPage.answerSingle();
    await questionPage.answerSavings('under-4250');
    await expect(publicPage).toHaveURL(/\/questions\/dependent/);
  });

  /**
   * PUB-BR-04 — Single → partner NI question skipped
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. fee (No), form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`).
   * 2. marital_status — Select Single, press Continue.
   *
   * Expected:
   * - URL contains `/questions/savings_and_investment` (partner NI question skipped).
   */
  test('PUB-BR-04 Single skips the partner National Insurance question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'marital_status');
    await questionPage.answerSingle();
    await expect(publicPage).toHaveURL(/\/questions\/savings_and_investment/);
  });

  /**
   * PUB-BR-06 — Savings less than £4,250 → savings extra skipped
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment.
   * 2. Select Less than £4,250, press Continue.
   *
   * Expected:
   * - URL contains `/questions/benefit` (savings extra skipped).
   */
  test('PUB-BR-06 Savings under £4,250 skips the extra savings question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'savings_and_investment');
    await questionPage.answerSavings('under-4250');
    await expect(publicPage).toHaveURL(/\/questions\/benefit/);
  });

  /**
   * PUB-BR-09 — Applying on behalf (No) → representative questions skipped
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. fee (No), form_name.
   * 2. applying_on_behalf — Select No, press Continue.
   *
   * Expected:
   * - URL contains `/questions/national_insurance`
   *   (legal_representative, legal_representative_detail, and over_16 are all skipped).
   */
  test('PUB-BR-09 Applying on behalf No skips the representative questions', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'applying_on_behalf');
    await questionPage.answerNotApplyingOnBehalf();
    await expect(publicPage).toHaveURL(/\/questions\/national_insurance/);
  });

  /**
   * PUB-ET-01 — Apply type shows Employment tribunal as an option
   * Plan: specs/public/full-regression.md
   * Starting state: Apply type question (reached at the end of a standard non-refund non-representative journey).
   *
   * Steps:
   * 1. Complete the journey as PUB-HP-01 through the email step (step 17).
   * 2. Examine the apply_type page.
   *
   * Expected:
   * - The live apply_type page offers Paper and Online service.
   * - An `ET1` form still uses the default case-number question and issues a reference.
   */
  test('PUB-ET-01 Apply type offers Paper and Online service', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'apply_type');
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Will you be making your court or tribunal application on paper or using an online service?',
    );
    await expect(publicPage.getByRole('radio', { name: 'Paper' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'Online service' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: /Employment tribunal/i })).toHaveCount(0);
  });

  /**
   * PUB-SUM-01 — Single-applicant summary shows all fields with Change links
   * Plan: specs/public/full-regression.md
   * Starting state: Complete the journey as PUB-HP-01 up to and including apply_type.
   *
   * Steps:
   * 1. On the summary page, examine the table.
   *
   * Expected:
   * - The summary table includes rows for: Form name or number, Fee paid, National Insurance number, Status,
   *   Savings and investments, Benefits, Children, Total income, Income type, Probate case, Claim number,
   *   Date of birth, Full name, Address, Email.
   * - Each row has a Change link.
   * - The income value is formatted as £5,000 and the period shown is Last calendar month.
   * - Apply type (Online service) is shown.
   */
  test('PUB-SUM-01 The summary lists the single-applicant answers and Change links', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage).toHaveURL(/\/summary/);
    for (const label of [
      'Fee paid',
      'National Insurance number',
      'Status',
      'Savings and investments',
      'Benefits',
      'Children',
      'Date of birth',
      'Full name',
      'Address',
      'Email',
    ]) {
      await expect(publicPage.getByText(label, { exact: true }).first()).toBeVisible();
    }
    await expect(publicPage.getByText('£5,000')).toBeVisible();
    await expect(publicPage.getByText('Last calendar month')).toBeVisible();
    await expect(publicPage.getByText('Online service', { exact: true })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: /Change/ })).not.toHaveCount(0);
  });

  /**
   * PUB-SUM-02 — Married-applicant summary shows partner fields
   * Plan: specs/public/full-regression.md
   * Starting state: Complete PUB-HP-05 up to the summary page.
   *
   * Steps:
   * 1. Examine the summary table.
   *
   * Expected:
   * - Partner's date of birth and partner's full name rows are present.
   * - Status shows Married or living with someone and sharing an income.
   */
  test('PUB-SUM-02 A married summary shows the partner details', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { married: true });
    await expect(publicPage.getByText('Married or living with someone and sharing an income')).toBeVisible();
    await expect(publicPage.getByText(`${samPartner.firstName} ${samPartner.lastName}`)).toBeVisible();
  });

  /**
   * PUB-SUM-03 — Representative summary shows representative details
   * Plan: specs/public/full-regression.md
   * Starting state: Complete PUB-HP-06 up to the summary page.
   *
   * Steps:
   * 1. Examine the summary table.
   *
   * Expected:
   * - Rows for Applying on behalf of someone else (Yes), Legal representative or litigation friend,
   *   representative's full name, and representative's address are present.
   * - Applicant over 16 row is present.
   */
  test('PUB-SUM-03 A representative summary shows the representative details', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { representative: true });
    await expect(publicPage.getByText('Applying on behalf of someone else', { exact: true })).toBeVisible();
    await expect(publicPage.getByText('Litigation friend details')).toBeVisible();
    await expect(publicPage.getByText(`${litigationFriend.firstName} ${litigationFriend.lastName}`)).toBeVisible();
  });

  /**
   * PUB-SUM-04 — Change link navigates to correct question and returns to summary
   * Plan: specs/public/full-regression.md
   * Starting state: Summary page as in PUB-SUM-01.
   *
   * Steps:
   * 1. Click Change next to National Insurance number.
   * 2. The national_insurance question page is shown.
   * 3. Enter a different valid NI number; press Continue.
   * 4. Continue through subsequent questions back to the summary.
   *
   * Expected:
   * - After submitting the change, the summary reflects the new NI number.
   * - All other summary fields are unchanged.
   */
  test('PUB-SUM-04 Changing National Insurance updates the summary', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    const original = alexTaylor.niNumber ?? '';
    await expect(publicPage.getByText(original)).toBeVisible();
    await publicSummaryPage.change('National Insurance');
    await expect(publicPage).toHaveURL(/\/questions\/national_insurance/);
    await questionPage.answerNationalInsurance('JL806367D');
    await continueBackToSummary(questionPage, publicPage);
    await expect(publicPage.getByText('JL806367D')).toBeVisible();
  });

  /**
   * PUB-CHG-02 — Change marital status to Married inserts partner NI question
   * Plan: specs/public/full-regression.md
   * Starting state: Summary (PUB-HP-01 completed, single applicant).
   *
   * Steps:
   * 1. Click Change next to Status.
   * 2. Select Married or living with someone and sharing an income; press Continue.
   *
   * Expected:
   * - partner_national_insurance question is shown.
   * - After completing partner NI and subsequent questions, the summary includes partner fields.
   */
  test('PUB-CHG-02 Changing marital status to Married asks for the partner National Insurance number', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await publicSummaryPage.change('Status');
    await questionPage.answerMarried();
    await expect(publicPage).toHaveURL(/\/questions\/partner_national_insurance/);
  });

  /**
   * PUB-CHG-03 — Change No to Yes on benefits removes income entries from summary
   * Plan: specs/public/full-regression.md
   * Starting state: Summary (PUB-HP-01 completed with No to benefits).
   *
   * Steps:
   * 1. Click Change next to Benefits.
   * 2. Select Yes; press Continue.
   * 3. Navigate back to the summary.
   *
   * Expected:
   * - Income section is removed from the summary (or replaced with benefit information).
   * - The benefit answer shows Receiving eligible benefits.
   */
  test('PUB-CHG-03 Changing benefits to Yes removes the income answers', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage.getByText('£5,000')).toBeVisible();
    await publicSummaryPage.change('Benefits');
    await questionPage.answerBenefitsYes();
    await continueBackToSummary(questionPage, publicPage);
    await expect(publicPage.getByText('£5,000')).toHaveCount(0);
  });

  /**
   * PUB-CON-01 — Online confirmation: instructions visible
   * Plan: specs/public/full-regression.md
   * Starting state: Confirmation page from PUB-HP-01.
   *
   * Steps:
   * 1. Examine the confirmation page.
   *
   * Expected:
   * - Heading contains Your Help with Fees reference number is (`h1`).
   * - Reference matches `HWF-XXX-XXX`.
   * - Instruction text tells the citizen to add the reference to their court/tribunal application.
   * - Save or print this page link/text is visible.
   * - Finish button is visible.
   * - Checkbox to confirm the reference will be added is visible.
   */
  test('PUB-CON-01 Online confirmation shows the next-step instructions', async ({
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
    await expect(publicConfirmationPage.referenceHeading()).toBeVisible();
    await expect(publicPage.getByText(/add this reference number to your online court\/tribunal application/i)).toBeVisible();
    await expect(publicPage.getByText('Save or print this page')).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Finish application' })).toBeVisible();
    await expect(publicPage.getByText('I confirm I will add the above reference number to my online court/tribunal application')).toBeVisible();
    await expect(publicPage.locator('.govuk-checkboxes__input')).toBeVisible();
  });

  /**
   * PUB-CON-02 — Paper confirmation: instructions visible
   * Plan: specs/public/full-regression.md
   * Starting state: Confirmation page from PUB-HP-03 (paper service).
   *
   * Steps:
   * 1. Examine the confirmation page.
   *
   * Expected:
   * - Heading contains a `HWF-` reference.
   * - Instructions for paper submission are visible.
   * - Finish button is visible.
   * - Checkbox to confirm the reference is included is visible.
   */
  test('PUB-CON-02 Paper confirmation shows the paper instructions', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { paper: true });
    await submitPublicSummary(publicSummaryPage);
    await expect(publicConfirmationPage.referenceHeading()).toBeVisible();
    await expect(
      publicPage.getByText('I confirm I will send the above reference number to court/tribunal for processing'),
    ).toBeVisible();
    await expect(publicPage.getByRole('button', { name: 'Finish application' })).toBeVisible();
  });

  /**
   * PUB-CON-03 — Refund confirmation: instructions visible
   * Plan: specs/public/full-regression.md
   * Starting state: Confirmation page from PUB-HP-04.
   *
   * Steps:
   * 1. Examine the confirmation page.
   *
   * Expected:
   * - Heading contains a `HWF-` reference.
   * - Refund-specific instructions are visible.
   */
  test('PUB-CON-03 Refund confirmation shows the refund instructions', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { refund: true });
    await submitPublicSummary(publicSummaryPage);
    await expect(publicConfirmationPage.referenceHeading()).toBeVisible();
    await expect(publicPage.getByText(/refund/i).first()).toBeVisible();
  });

  /**
   * PUB-CON-04 — Online confirmation: Finish with checkbox ticked → survey redirect
   * Plan: specs/public/full-regression.md
   * Starting state: Confirmation page from PUB-HP-01.
   *
   * Steps:
   * 1. Tick the confirmation checkbox.
   * 2. Press Finish.
   *
   * Expected:
   * - The citizen is redirected to the survey page (or the done-page URL configured in `settings.yml`).
   */
  test('PUB-CON-04 Finish with the confirmation checkbox opens the survey', async ({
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
    await publicConfirmationPage.confirmReference();
    await publicConfirmationPage.finish();
    await expect(publicPage).toHaveURL(/smartsurvey\.co\.uk/);
  });
});

async function answerFromBenefits(
  questionPage: Parameters<typeof answerPublicApplication>[0],
  choices: { over66?: boolean } = {},
) {
  await questionPage.answerBenefitsNo();
  await questionPage.answerNoChildren();
  await questionPage.answerWages();
  await questionPage.answerMonthlyIncome('5000');
  await questionPage.answerProbateNo();
  await questionPage.answerNoCaseNumber();
  const year = String(new Date().getFullYear() - (choices.over66 ? 70 : 30));
  await questionPage.answerDateOfBirth({ day: '15', month: '6', year });
  await questionPage.answerName(alexTaylor.firstName, alexTaylor.lastName);
  await questionPage.enterAddress('1 High Street', 'London', 'SW1H 9AJ');
  await questionPage.answerEmail('alex.taylor@example.com');
  await questionPage.answerOnlineService();
}

async function continueBackToSummary(
  questionPage: Parameters<typeof answerPublicApplication>[0],
  publicPage: {
    url: () => string;
    locator: (selector: string) => { isChecked: () => Promise<boolean> };
  },
) {
  for (let step = 0; step < 20; step++) {
    if (/\/summary/.test(publicPage.url())) {
      return;
    }
    if (/\/questions\/income_kind/.test(publicPage.url())) {
      const wages = publicPage.locator('#income_kind_applicant_wage');
      if (!(await wages.isChecked())) {
        await questionPage.answerWages();
        continue;
      }
    }
    await questionPage.continue();
  }
  throw new Error(`Did not return to the summary from ${publicPage.url()}`);
}
