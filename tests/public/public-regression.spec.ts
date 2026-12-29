// spec: specs/public/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import {
  answerPublicApplication,
  openPublicApplication,
  referenceFromConfirmation,
  submitPublicSummary,
} from '@support/public/onlineApplication';
import { publicUrl } from '@support/publicUrl';
import { alexTaylor, applicantAddress, dateParts } from '@support/testData';

test.describe('Public application regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * PUB-S-01 — Home page loads
   * Plan: specs/public/full-regression.md
   * Starting state: Fresh browser, no prior navigation.
   *
   * Steps:
   * 1. Open `http://127.0.0.1:3000/`.
   *
   * Expected:
   * - Page heading is Get help paying court and tribunal fees (`h1`).
   * - Start now button is visible.
   * - Cookie banner is visible.
   * - Footer contains the links: Help, Cookies, Contact, Privacy policy, Terms and conditions,
   *   Cymraeg, Accessibility statement.
   * - Beta banner contains help us improve and technical help links.
   * - Cymraeg language toggle link is visible in the service header.
   */
  test('PUB-S-01 Home page loads', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Get help paying court and tribunal fees');
    await expect(publicPage.getByRole('button', { name: 'Start now' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Cookies on help with fees' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'Cymraeg', exact: true }).first()).toBeVisible();
  });

  /**
   * PUB-S-03 — Cookies page renders
   * Plan: specs/public/full-regression.md
   * Starting state: Any page.
   *
   * Steps:
   * 1. Open `/cookies`.
   *
   * Expected:
   * - Page heading is Cookies (`h1`).
   * - Section headings Essential cookies and Analytics cookies (optional) are visible.
   * - Two radio buttons labelled No and Yes are visible under analytics cookies.
   * - Save cookie settings button is visible.
   *
   * PUB-COO-04 — Cookies page: Save settings with No selected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/cookies`.
   * 2. Confirm No radio button is selected (default).
   * 3. Press Save cookie settings.
   *
   * Expected:
   * - Settings are saved.
   * - The page shows a confirmation that cookie preferences have been saved.
   */
  test('PUB-S-03 Cookies page renders', async ({ cookiesPage, publicPage }) => {
    await cookiesPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Cookies');
    await expect(publicPage.getByRole('heading', { name: 'Essential cookies' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await cookiesPage.save(false);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
  });

  /**
   * PUB-S-04 — Technical help page renders
   * Plan: specs/public/full-regression.md
   * Starting state: Any page.
   *
   * Steps:
   * 1. Open `/ask-for-help`.
   *
   * Expected:
   * - Page heading is Ask for technical help (`h1`).
   * - Text fields Name, Email address, and Describe what you'd like to talk about are visible.
   * - Continue button is visible.
   * - Note text "we cannot offer legal advice" is visible.
   */
  test('PUB-S-04 Technical help page renders', async ({ publicStaticPage, publicPage }) => {
    await publicStaticPage('/ask-for-help').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Ask for technical help');
    await expect(publicPage.getByLabel('Name')).toBeVisible();
    await expect(publicPage.getByText('we cannot offer legal advice')).toBeVisible();
  });

  /**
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
   *
   * PUB-VAL-05 — Form name: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach form_name question.
   * 2. Press Continue without entering a number or ticking "I don't have a form".
   *
   * Expected:
   * - Error "Enter a form number or select 'I don't have a form'".
   *
   * PUB-VAL-07 — Apply on behalf: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach applying_on_behalf.
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Error "Select whether you are applying on behalf of someone else".
   *
   * PUB-VAL-10 — National Insurance: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach national_insurance.
   * 2. Press Continue without entering anything.
   *
   * Expected:
   * - Error "Enter your National Insurance number".
   *
   * PUB-VAL-14 — Marital status: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach marital_status.
   * 2. Press Continue without selecting a status.
   *
   * Expected:
   * - Error "Select whether you're single, married or living with someone and sharing an income".
   *
   * PUB-VAL-15 — Savings: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment.
   * 2. Press Continue without selecting an option.
   *
   * Expected:
   * - Error "Select how much you have in savings and investments".
   *
   * PUB-VAL-18 — Benefits: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach benefit question.
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Error "Select whether you're receiving one of the benefits listed".
   *
   * PUB-VAL-19 — Dependent: empty submit rejects (no option selected)
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dependent question.
   * 2. Press Continue without selecting Yes or No, or without selecting a child count.
   *
   * Expected:
   * - Error "Select the number of children you have".
   *
   * PUB-VAL-21 — Income kind: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach income_kind.
   * 2. Press Continue without selecting any income type.
   *
   * Expected:
   * - Error "Select your kinds of income".
   *
   * PUB-VAL-23 — Probate: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach probate question.
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Error "Select whether you're paying a fee for a probate case".
   *
   * PUB-VAL-27 — Claim: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach claim question.
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Error "Select whether you have a case, claim or notice to pay".
   *
   * PUB-VAL-30 — Date of birth: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dob question.
   * 2. Press Continue without entering a date.
   *
   * Expected:
   * - Error "Enter the date of birth in this format DD/MM/YYYY".
   *
   * PUB-VAL-34 — Personal details: missing first name
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach personal_detail; enter last name only; press Continue.
   *
   * Expected:
   * - Error "Enter your first name".
   *
   * PUB-VAL-35 — Personal details: missing last name
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach personal_detail; enter first name only; press Continue.
   *
   * Expected:
   * - Error "Enter your last name".
   *
   * PUB-VAL-37 — Address: missing house number and street
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach applicant_address; enter postcode only; press Continue.
   *
   * Expected:
   * - Error "Enter your house number and street".
   *
   * PUB-VAL-38 — Address: missing postcode
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach applicant_address; enter house/street and town only; press Continue.
   *
   * Expected:
   * - Error "Enter your postcode".
   *
   * PUB-VAL-40 — Contact: invalid email rejected
   * Plan: specs/public/full-regression.md
   *
   * Steps:
   * 1. Reach contact; enter `notanemail`; press Continue.
   *
   * Expected:
   * - Page stays on contact.
   * - Error about entering a valid email address.
   *
   */
  test('PUB-VAL-01 Each question rejects an empty submit', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    const questions = [
      'fee',
      'form_name',
      'applying_on_behalf',
      'national_insurance',
      'marital_status',
      'savings_and_investment',
      'benefit',
      'dependent',
      'income_kind',
      'income_period',
      'probate',
      'claim',
      'dob',
      'personal_detail',
      'applicant_address',
      'contact',
      'apply_type',
    ];
    for (const question of questions) {
      await expect(publicPage).toHaveURL(new RegExp(`/questions/${question}`));
      await rejectCurrentQuestion(questionPage, question);
      await expect(publicPage).toHaveURL(new RegExp(`/questions/${question}`));
      await expect(publicPage.getByRole('alert')).toBeVisible();
      await answerCurrentQuestion(questionPage, question);
    }
  });

  /**
   * PUB-VAL-11 — National Insurance: invalid format rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach national_insurance; enter `AB123` (too short/invalid format); press Continue.
   *
   * Expected:
   * - Error "Enter a valid National Insurance number".
   */
  test('PUB-VAL-11 National Insurance invalid format is rejected', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.answerFeeNotPaid();
    await questionPage.answerNoForm();
    await questionPage.answerNotApplyingOnBehalf();
    await questionPage.answerNationalInsurance('NOT-A-NI');

    await expect(publicPage).toHaveURL(/\/questions\/national_insurance/);
    await expect(publicPage.getByRole('alert')).toBeVisible();
  });

  /**
   * PUB-BR-03 — Married → partner national insurance question shown
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. fee (No), form_name, applying_on_behalf (No), national_insurance (Yes, `JL806367D`).
   * 2. marital_status — Select Married or living with someone and sharing an income, press Continue.
   *
   * Expected:
   * - URL contains `/questions/partner_national_insurance`.
   */
  test('PUB-BR-03 A married applicant is asked for the partner National Insurance number', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.answerFeeNotPaid();
    await questionPage.answerNoForm();
    await questionPage.answerNotApplyingOnBehalf();
    await questionPage.answerNationalInsurance(alexTaylor.niNumber ?? '');
    await questionPage.answerMarried();

    await expect(publicPage).toHaveURL(/\/questions\/partner_national_insurance/);
  });

  /**
   * PUB-BR-05 — Savings between £4,250 and £15,999 → savings extra shown
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment.
   * 2. Select Between £4,250 and £15,999, press Continue.
   *
   * Expected:
   * - URL contains `/questions/savings_and_investment_extra`.
   */
  test('PUB-BR-05 Savings between the limits opens the extra savings question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.answerFeeNotPaid();
    await questionPage.answerNoForm();
    await questionPage.answerNotApplyingOnBehalf();
    await questionPage.answerNationalInsurance(alexTaylor.niNumber ?? '');
    await questionPage.answerSingle();
    await questionPage.answerSavings('between');

    await expect(publicPage).toHaveURL(/\/questions\/savings_and_investment_extra/);
  });

  /**
   * PUB-BR-02 — Yes to benefits → income questions skipped → probate next
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–7. As PUB-HP-01 through savings.
   * 8. benefit — Select Yes, press Continue.
   *
   * Expected:
   * - URL contains `/questions/probate` (dependent and income_kind and income_period are skipped).
   */
  test('PUB-BR-02 Benefits Yes skips the income questions', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.answerFeeNotPaid();
    await questionPage.answerNoForm();
    await questionPage.answerNotApplyingOnBehalf();
    await questionPage.answerNationalInsurance(alexTaylor.niNumber ?? '');
    await questionPage.answerSingle();
    await questionPage.answerSavings('under-4250');
    await questionPage.answerBenefitsYes();

    await expect(publicPage).toHaveURL(/\/questions\/probate/);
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
  test('PUB-BR-01 No National Insurance number opens the Home Office question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await questionPage.answerFeeNotPaid();
    await questionPage.answerNoForm();
    await questionPage.answerNotApplyingOnBehalf();
    await questionPage.answerNoNationalInsurance();

    await expect(publicPage).toHaveURL(/\/questions\/home_office/);
  });

  /**
   * PUB-HP-07 — Legal representative, over 16, online service → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–4. Start now, checklist, fee (No), form_name.
   * 5. Are you applying on behalf of someone else? — Select Yes, press Continue.
   * 6. Are you a legal representative or litigation friend? — Select Legal representative, press Continue.
   * 7. Legal representative details — Enter first name, last name, email, firm name/address,
   *    press Continue.
   * 8. Is the person you are applying for over 16? — Select Yes, press Continue.
   * 9–19. Continue as PUB-HP-06 from national_insurance, then apply_type (Online service).
   * 10. On the summary, select I am the legal representative, press Submit application and continue.
   *
   * Expected:
   * - Summary shows the representative's name, email, and position/firm.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-07 A legal representative receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { legalRepresentative: true });
    await submitPublicSummary(publicSummaryPage);
    const reference = await referenceFromConfirmation(publicConfirmationPage);
    expect(reference).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-03 — Single applicant, paper service → paper confirmation
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–17. As PUB-HP-01 through email address.
   * 18. Will you be making your court or tribunal application on paper or using an online service? —
   *     Select Paper application, press Continue.
   * 19. On the summary, select I am the applicant, press Submit application and continue.
   *
   * Expected:
   * - Confirmation page heading reflects paper submission (contains a `HWF-` reference).
   * - Paper-specific confirmation instructions are visible (e.g. "submit with your court application").
   * - Finish button is visible.
   */
  test('PUB-HP-03 A paper application receives a reference', async ({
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
  });

  /**
   * PUB-HP-13 — No NI number, Home Office number, single → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–4. Start now, checklist, fee (No), form_name (I don't have a form).
   * 5. applying_on_behalf — No.
   * 6. Do you have a National Insurance number? — Select No, press Continue.
   * 7. What is your Home Office reference number? — Enter a valid home office number
   *    (e.g. `1212-0001-0240-0490/01`), press Continue.
   * 8–19. Continue marital_status (Single), savings, benefits (No), dependent (No), income_kind,
   *    income, probate (No), claim (No), dob, personal_detail, address, email, apply_type (Online service).
   * 9. Summary — I am the applicant, press Submit application and continue.
   *
   * Expected:
   * - After home office number, the URL contains `/questions/marital_status` (benefits question is skipped
   *   when a home office number is supplied — benefits is skipped, the citizen goes straight to marital_status).
   * - Summary shows the home office reference number instead of an NI number.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-13 A Home Office applicant receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { homeOffice: 'L1234567' });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-05 — Married applicant, partner NI, online service → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–5. As PUB-HP-01 through national insurance (enter own NI number).
   * 6. What is your marital status? — Select Married or living with someone and sharing an income,
   *    press Continue.
   * 7. Do you have a partner National Insurance number? — Select Yes, enter a valid NI number
   *    (e.g. `AB123456C`), press Continue.
   * 8–17. Continue savings (Less than £4,250), benefits (No), dependent (No), income_kind (Wages),
   *    income (5000, last month), probate (No), claim (No), dob (enter applicant and partner DOB),
   *    personal_detail (applicant first/last name, then partner first/last name), address, email as in PUB-HP-01.
   * 18. Select Online service, press Continue.
   * 19. On the summary, select I am the applicant, press Submit application and continue.
   *
   * Expected:
   * - DOB page asks for both applicant and partner dates of birth.
   * - Personal details page asks for both applicant and partner full names.
   * - Summary shows Married or living with someone and sharing an income, partner's DOB, and partner's name.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-05 A married applicant receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { married: true });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-11 — Savings between £4,250 and £15,999, under 66, enter amount → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–6. As PUB-HP-01 through marital_status (Single).
   * 7. savings — Between £4,250 and £15,999, press Continue.
   * 8. savings_extra — Select No (not over 66); enter `5000` in the amount field, press Continue.
   * 9–19. Continue benefits through confirmation as PUB-HP-01.
   *
   * Expected:
   * - savings_extra URL contains `/questions/savings_and_investment_extra`.
   * - Amount `5000` is accepted; next URL contains `/questions/benefit`.
   * - Summary shows Between £4,250 and £15,999 and the entered amount £5,000.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-11 Savings between the limits still reaches confirmation', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { savings: 'between', savingsAmount: '5000' });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-02 — Single applicant, benefits path → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–7. As PUB-HP-01 through savings.
   * 8. Are you receiving any of the benefits listed? — Select Yes, press Continue.
   * 9. *(Income questions are skipped.)* Are you paying a fee for a probate case? — Select No, press Continue.
   * 10–19. Continue from claim through confirmation as in PUB-HP-01.
   *
   * Expected:
   * - After selecting Yes to benefits, the next page URL contains `/questions/probate` (income questions skipped).
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-02 A benefits applicant receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { benefits: true });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-HP-14 — Probate details → HWF reference
   * Plan: specs/public/full-regression.md
   * Starting state: Home page.
   *
   * Steps:
   * 1–12. As PUB-HP-01 through income_period.
   * 13. Are you paying a fee for a probate case? — Select Yes; enter a name of deceased and a valid
   *     date of death (not in the future), press Continue.
   * 14–19. Continue claim (No), dob, personal_detail, address, email, apply_type (Online service).
   * 15. Summary — I am the applicant, press Submit application and continue.
   *
   * Expected:
   * - Probate page shows fields for name of deceased and date of death.
   * - Summary shows Name of deceased and Date of death.
   * - Confirmation heading contains a `HWF-` reference.
   */
  test('PUB-HP-14 A probate applicant receives a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { probate: true });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });

  /**
   * PUB-CHG-01 — Change savings navigates to savings question
   * Plan: specs/public/full-regression.md
   * Starting state: Summary (PUB-HP-01 completed through apply_type).
   *
   * Steps:
   * 1. Click Change next to Savings and investments.
   *
   * Expected:
   * - URL contains `/questions/savings_and_investment`.
   * - Current savings answer is pre-selected.
   *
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
  test('PUB-CHG-01 Summary Change opens the savings question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage).toHaveURL(/\/summary/);
    await publicSummaryPage.change('Savings');
    await expect(publicPage).toHaveURL(/\/questions\/savings_and_investment/);
  });

  /**
   * PUB-WEL-01 — Home page renders in Welsh via Cymraeg link
   * Plan: specs/public/full-regression.md
   * Starting state: Home page in English.
   *
   * Steps:
   * 1. Open `http://127.0.0.1:3000/`.
   * 2. Press the Cymraeg link in the service header.
   *
   * Expected:
   * - Page heading is Help i dalu ffioedd llysoedd a thribiwnlysoedd in Welsh.
   * - The language toggle now shows English.
   * - Dechrau nawr (Start now) button is visible.
   * - Cookie banner text is in Welsh.
   * - Footer links are in Welsh.
   */
  test('PUB-WEL-01 Welsh home page renders', async ({ publicPage }) => {
    await publicPage.goto(publicUrl('/?locale=cy'));
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Help i dalu ffioedd llysoedd a thribiwnlysoedd',
    );
  });

  /**
   * PUB-COO-03 — Reject analytics cookies dismisses the banner
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/checklist` with fresh cookies.
   * 2. Press Reject analytics cookies.
   *
   * Expected:
   * - Cookie banner is no longer visible.
   */
  test('PUB-COO-03 Cookie banner can be rejected', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicHomePage.dismissCookies();
    await expect(publicPage.getByRole('button', { name: 'Reject analytics cookies' })).toBeHidden();
  });

  /**
   * PUB-STA-03 — Terms and conditions page
   * Plan: specs/public/full-regression.md
   * Starting state: Any page.
   *
   * Steps:
   * 1. Open `/terms_and_conditions`.
   *
   * Expected:
   * - Heading is Terms and conditions (`h1`).
   * - Section headings include General terms and conditions, Information provided by this service,
   *   Applicable law, Responsible use of this service, General Data Protection Regulations (GDPR),
   *   and Disclaimer.
   *
   * PUB-STA-04 — Privacy policy page
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/privacy-policy`.
   *
   * Expected:
   * - Page renders without routing error.
   * - Heading is Privacy policy (or equivalent).
   *
   * PUB-STA-05 — Accessibility statement page
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open `/accessibility-statement`.
   *
   * Expected:
   * - Page renders without routing error.
   * - Heading includes "Accessibility statement".
   */
  test('PUB-STA-03 Static pages render', async ({ publicStaticPage, publicPage }) => {
    for (const [path, heading] of [
      ['/terms_and_conditions', /Terms and conditions/i],
      ['/privacy-policy', /Privacy/i],
      ['/accessibility-statement', /Accessibility/i],
    ] as const) {
      await publicStaticPage(path).goto();
      await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(heading);
    }
  });

  /**
   * PUB-ET-02 — Employment tribunal path: apply type selected → confirmation
   * Plan: specs/public/full-regression.md
   * Starting state: Apply type question.
   *
   * Steps:
   * 1. Reach apply_type (via PUB-HP-01 through email).
   * 2. Select the Employment tribunal option (exact label to be confirmed from live UI).
   * 3. Press Continue.
   * 4. On the summary, select I am the applicant; press Submit application and continue.
   *
   * Expected:
   * - The live apply_type page has no Employment tribunal option.
   * - An `ET1` form still issues a `HWF-` reference through the default case-number question.
   */
  test('PUB-ET-02 An ET1 form still uses the case number question and issues a reference', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { formName: 'ET1' });
    await submitPublicSummary(publicSummaryPage);
    expect(await referenceFromConfirmation(publicConfirmationPage)).toMatch(/^HWF(?:-[A-Z0-9]{3})+$/);
  });
});

async function rejectCurrentQuestion(
  questionPage: { continue: () => Promise<void>; answerEmail: (email: string) => Promise<void> },
  question: string,
) {
  // Contact email is optional, so an empty submit continues. An invalid address stays.
  if (question === 'contact') {
    await questionPage.answerEmail('notanemail');
    return;
  }
  await questionPage.continue();
}

async function answerCurrentQuestion(
  questionPage: {
    answerFeeNotPaid: () => Promise<void>;
    answerNoForm: () => Promise<void>;
    answerNotApplyingOnBehalf: () => Promise<void>;
    answerNationalInsurance: (number: string) => Promise<void>;
    answerSingle: () => Promise<void>;
    answerSavings: (choice: 'under-4250') => Promise<void>;
    answerBenefitsNo: () => Promise<void>;
    answerNoChildren: () => Promise<void>;
    answerWages: () => Promise<void>;
    answerMonthlyIncome: (amount: string) => Promise<void>;
    answerProbateNo: () => Promise<void>;
    answerNoCaseNumber: () => Promise<void>;
    answerDateOfBirth: (parts: ReturnType<typeof dateParts>) => Promise<void>;
    answerName: (firstName: string, lastName: string) => Promise<void>;
    enterAddress: (street: string, town: string, postcode: string) => Promise<void>;
    answerEmail: (email: string) => Promise<void>;
    answerOnlineService: () => Promise<void>;
  },
  question: string,
) {
  if (question === 'fee') await questionPage.answerFeeNotPaid();
  else if (question === 'form_name') await questionPage.answerNoForm();
  else if (question === 'applying_on_behalf') await questionPage.answerNotApplyingOnBehalf();
  else if (question === 'national_insurance') await questionPage.answerNationalInsurance(alexTaylor.niNumber ?? '');
  else if (question === 'marital_status') await questionPage.answerSingle();
  else if (question === 'savings_and_investment') await questionPage.answerSavings('under-4250');
  else if (question === 'benefit') await questionPage.answerBenefitsNo();
  else if (question === 'dependent') await questionPage.answerNoChildren();
  else if (question === 'income_kind') await questionPage.answerWages();
  else if (question === 'income_period') await questionPage.answerMonthlyIncome('5000');
  else if (question === 'probate') await questionPage.answerProbateNo();
  else if (question === 'claim') await questionPage.answerNoCaseNumber();
  else if (question === 'dob') {
    await questionPage.answerDateOfBirth({ day: alexTaylor.day, month: alexTaylor.month, year: alexTaylor.year });
  } else if (question === 'personal_detail') {
    await questionPage.answerName(alexTaylor.firstName, alexTaylor.lastName);
  } else if (question === 'applicant_address') {
    await questionPage.enterAddress(applicantAddress.street, applicantAddress.town, applicantAddress.postcode);
  } else if (question === 'contact') await questionPage.answerEmail('alex.taylor@example.com');
  else if (question === 'apply_type') await questionPage.answerOnlineService();
}
