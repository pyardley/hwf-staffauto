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

  /**
   * PUBJ-01 — Start now opens the checklist, and Continue opens Refund
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Open `/`.
   * 2. Press Start now.
   * 3. On Important: read before you start, press Continue.
   *
   * Expected
   *
   * - The checklist heading is visible before Continue.
   * - After Continue the page is Refund, question `fee`, and asks Have you already paid the court or tribunal fee?
   *
   * PUB-S-02 — Start now opens checklist, Continue opens Refund
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. Open `/`.
   * 2. Press Start now.
   * 3. On Important: read before you start, press Continue.
   *
   * Expected:
   * - Checklist heading is Important: read before you start (`h1`).
   * - After Continue, the URL contains `/questions/fee`.
   * - The page heading is Have you already paid the court or tribunal fee? (`h1`).
   */
  test('PUBJ-01 Start now opens the checklist, and Continue opens Refund', async ({ publicHomePage, checklistPage, publicPage }) => {
    await publicHomePage.start();

    await expect(checklistPage.heading()).toHaveText('Important: read before you start');
    await checklistPage.continue();

    await expect(publicPage).toHaveURL(/\/questions\/fee(?:\?|$)/);
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Have you already paid the court or tribunal fee?');
  });

  /**
   * PUBJ-02 — Refund rejects an empty submit
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Open Refund, as in PUBJ-01.
   * 2. Press Continue without choosing Yes or No.
   *
   * Expected
   *
   * - The page stays on Refund.
   * - An error summary is visible.
   *
   * PUB-VAL-01 — Fee: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open fee question (checklist → Continue).
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Page stays on fee question (`/questions/fee`).
   * - Error summary is visible.
   * - Error text includes "Select whether you've already paid the fee".
   */
  test('PUBJ-02 Refund rejects an empty submit', async ({ publicHomePage, checklistPage, questionPage, publicPage }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.continue();

    await expect(publicPage).toHaveURL(/\/questions\/fee(?:\?|$)/);
    await expect(publicPage.getByRole('alert')).toBeVisible();
  });

  /**
   * PUBJ-03 — An applicant using an online service receives a reference
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Follow the journey above: fee not paid, no form number, not applying on behalf, the seeded Faker National Insurance number, single, savings Less than £4,250, benefits No, no children, wages, income `5000` for the last calendar month, probate No, no case number, the seeded Faker date of birth, name, address, and email, Online service.
   * 2. On the summary, accept the declaration as the applicant and press Submit application and continue.
   *
   * Expected
   *
   * - The summary shows the savings, the income `£5,000`, and Online service before submit.
   * - The confirmation heading contains Your Help with Fees reference number is and a reference in the form `HWF-XXX-XXX`.
   * - The page says the reference must be added to the online court or tribunal application.
   * - The reference is the value the staff plan looks up. Keep it for that plan.
   *
   * PUB-HP-01 — Single applicant, wages, online service → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. Press Start now, then Continue on the checklist.
   * 2. Have you already paid the court or tribunal fee? — Select No, press Continue.
   * 3. What is the court or tribunal form number? — Select I don't have a form, press Continue.
   * 4. Are you applying on behalf of someone else? — Select No, press Continue.
   * 5. Do you have a National Insurance number? — Select Yes, enter `JL806367D`, press Continue.
   * 6. What is your marital status? — Select Single, press Continue.
   * 7. How much do you have in savings and investments? — Select Less than £4,250, press Continue.
   * 8. Are you receiving any of the benefits listed? — Select No, press Continue.
   * 9. Do you have any children who are financially dependent on you? — Select No, press Continue.
   * 10. What kinds of income do you receive? — Select Wages before tax and National Insurance are taken off,
   *     press Continue.
   * 11. How much income did you receive? — Enter `5000`, select This is for the last calendar month,
   *     press Continue.
   * 12. Are you paying a fee for a probate case? — Select No, press Continue.
   * 13. Do you have a case, claim or notice to pay number? — Select No, press Continue.
   * 14. What is your date of birth? — Enter a valid date (e.g. 15/06/1985), press Continue.
   * 15. What is your full name? — Enter a title, first name, and last name, press Continue.
   * 16. What is your address? — Enter house number/street, town, postcode, press Continue.
   * 17. What is your email address? — Enter a valid email (optional field), press Continue.
   * 18. Will you be making your court or tribunal application on paper or using an online service? —
   *     Select Online service, press Continue.
   * 19. On the summary (Check your answers), select I am the applicant under the declaration,
   *     press Submit application and continue.
   *
   * Expected:
   * - Summary shows Less than £4,250, £5,000, and Online service before submission.
   * - Confirmation heading contains Your Help with Fees reference number is (`h1`).
   * - Reference matches the pattern `HWF-XXX-XXX`.
   * - Page mentions adding the reference number to the online court/tribunal application.
   */
  test('PUBJ-03 An applicant using an online service receives a reference', async ({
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

  /**
   * PUBJ-04 — A litigation friend receives a reference
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Follow PUBJ-03, with these answers instead of "not applying on behalf":
   *    - Are you applying on behalf of someone else? — Yes
   *    - Are you a legal representative or litigation friend? — Litigation friend
   *    - Representative first name and last name from the seeded Faker litigation friend, with a Faker address
   *    - Over 16 — Yes
   * 2. Continue from National Insurance as in PUBJ-03. The address step is followed by the paper-or-online question, not by the applicant email question. Choose Online service.
   * 3. Accept the declaration as the representative and submit.
   *
   * Expected
   *
   * - The summary names the representative.
   * - The confirmation heading contains a `HWF-` reference.
   *
   * PUB-HP-06 — Litigation friend, over 16, online service → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–3. Start now, checklist, fee (No).
   * 4. form_name — I don't have a form.
   * 5. Are you applying on behalf of someone else? — Select Yes, press Continue.
   * 6. Are you a legal representative or litigation friend? — Select Litigation friend, press Continue.
   * 7. Legal representative or litigation friend details — Enter first name, last name, email, and address,
   *    press Continue.
   * 8. Is the person you are applying for over 16? — Select Yes, press Continue.
   * 9–19. Continue national_insurance, marital_status (Single), savings, benefits (No), dependent (No),
   *    income_kind (Wages), income (5000, last month), probate (No), claim (No), dob, personal_detail,
   *    address. After address, the apply_type question follows (email is skipped for representatives).
   *    Select Online service, press Continue.
   * 10. On the summary, select I am the litigation friend, press Submit application and continue.
   *
   * Expected:
   * - Summary shows the representative's name.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUBJ-04 A litigation friend receives a reference', async ({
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

  /**
   * PUBJ-05 — Savings of £16,000 or more still reaches confirmation
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Follow PUBJ-03, and on savings choose £16,000 or more.
   *
   * Expected
   *
   * - There is no extra savings amount page.
   * - Benefits is the next question.
   * - Submit still ends on a confirmation heading with a `HWF-` reference.
   * - Staff decide the savings outcome later. This scenario only proves the citizen can submit.
   *
   * PUB-HP-12 — Savings £16,000 or more, no extra savings page → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–6. As PUB-HP-01 through marital_status (Single).
   * 7. savings — £16,000 or more, press Continue.
   *
   * Expected:
   * - Next URL contains `/questions/benefit` (savings-extra page is skipped).
   * - PUB-HP-01 confirmation behaviour applies.
   *
   * PUB-BR-07 — Savings £16,000 or more → savings extra skipped
   * Plan: specs/public/full-regression.md
   *
   * Steps:
   * 1. Reach savings_and_investment.
   * 2. Select £16,000 or more, press Continue.
   *
   * Expected:
   * - URL contains `/questions/benefit` (savings extra skipped).
   *
   */
  test('PUBJ-05 Savings of £16,000 or more still reaches confirmation', async ({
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

  /**
   * PUBJ-06 — A refund skips the paper-or-online question
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Follow PUBJ-03, and on Refund choose Yes.
   * 2. Enter a date the fee was paid that is today, or otherwise inside the last 3 months.
   * 3. Continue as the applicant through email.
   *
   * Expected
   *
   * - Continue on the email question opens the summary. The paper-or-online question is not shown.
   * - The confirmation page is the refund confirmation and contains a `HWF-` reference.
   *
   * PUB-HP-04 — Refund — single applicant, skips apply type → refund confirmation
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1. Press Start now, then Continue.
   * 2. Have you already paid the court or tribunal fee? — Select Yes; enter a date within the last
   *    3 months (e.g. 10 days ago), press Continue.
   * 3. Continue form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`), marital_status
   *    (Single), savings (Less than £4,250), benefits (No), dependent (No), income_kind (Wages), income
   *    (5000, last calendar month), probate (No), claim (No), dob, personal_detail, address as in PUB-HP-01.
   * 4. What is your email address? — Enter a valid email, press Continue.
   * 5. *(Apply type question is NOT shown.)*
   * 6. On the summary, select I am the applicant, press Submit application and continue.
   *
   * Expected:
   * - After the email step, the URL contains `/summary` (apply type is skipped).
   * - Confirmation page is the refund confirmation and contains a `HWF-` reference.
   *
   * PUB-BR-10 — Refund skips apply_type (non-representative)
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. fee — Yes (refund), enter valid date within 3 months.
   * 2. Continue through form_name, applying_on_behalf (No), national_insurance, marital_status (Single),
   *    savings, benefits (No), dependent (No), income_kind, income, probate (No), claim (No), dob,
   *    personal_detail, address.
   * 3. contact — Enter email; press Continue.
   *
   * Expected:
   * - URL after email is `/applications/:app_id/summary` (apply_type is skipped).
   */
  test('PUBJ-06 A refund skips the paper-or-online question', async ({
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

  /**
   * PUBJ-07 — Finish without the confirmation checkbox
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Reach the confirmation page as in PUBJ-03.
   * 2. Press Finish without ticking the confirmation checkbox.
   *
   * Expected
   *
   * - The page stays on the confirmation.
   * - The error tells the citizen they must confirm they will add the reference to the court or tribunal application.
   *
   * PUB-VAL-42 — Confirmation: finish without checkbox
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach confirmation (via PUB-HP-01 steps 1–19).
   * 2. Press Finish without ticking the confirmation checkbox.
   *
   * Expected:
   * - Page stays on confirmation.
   * - Error "You must confirm you will add the above reference number to your online court/tribunal application".
   */
  test('PUBJ-07 Finish without the confirmation checkbox', async ({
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

  /**
   * PUBJ-08 — Summary without the declaration
   * Plan: specs/public/online-application.md
   * Steps
   *
   * 1. Reach the summary as in PUBJ-03.
   * 2. Press Submit application and continue without choosing who is signing.
   *
   * Expected
   *
   * - The page stays on the summary.
   * - The error asks who is completing the application.
   * - No reference is issued, so staff lookup of a guessed reference does not find this attempt.
   *
   * PUB-VAL-41 — Summary: submit without declaration
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach summary (via PUB-HP-01 steps 1–18).
   * 2. Press Submit application and continue without selecting who is completing the application.
   *
   * Expected:
   * - Page stays on summary.
   * - Error "Select whether you are the applicant/litigation friend or legal representative completing this application".
   * - No reference is issued.
   */
  test('PUBJ-08 Summary without the declaration', async ({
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
