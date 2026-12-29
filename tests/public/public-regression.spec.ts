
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

  // PUB-S-01

  test('PUB-S-01 Home page loads', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Get help paying court and tribunal fees');
    await expect(publicPage.getByRole('button', { name: 'Start now' })).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: 'Cookies on help with fees' })).toBeVisible();
    await expect(publicPage.getByRole('link', { name: 'Cymraeg', exact: true }).first()).toBeVisible();
  });

  // PUB-S-03

  // PUB-COO-04

  test('PUB-S-03 Cookies page renders', async ({ cookiesPage, publicPage }) => {
    await cookiesPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Cookies');
    await expect(publicPage.getByRole('heading', { name: 'Essential cookies' })).toBeVisible();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await cookiesPage.save(false);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
  });

  // PUB-S-04

  test('PUB-S-04 Technical help page renders', async ({ publicStaticPage, publicPage }) => {
    await publicStaticPage('/ask-for-help').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Ask for technical help');
    await expect(publicPage.getByLabel('Name')).toBeVisible();
    await expect(publicPage.getByText('we cannot offer legal advice')).toBeVisible();
  });

  // PUB-VAL-01

  // PUB-VAL-05

  // PUB-VAL-07

  // PUB-VAL-10

  // PUB-VAL-14

  // PUB-VAL-15

  // PUB-VAL-18

  // PUB-VAL-19

  // PUB-VAL-21

  // PUB-VAL-23

  // PUB-VAL-27

  // PUB-VAL-30

  // PUB-VAL-34

  // PUB-VAL-35

  // PUB-VAL-37

  // PUB-VAL-38

  // PUB-VAL-40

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

  // PUB-VAL-11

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

  // PUB-BR-03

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

  // PUB-BR-05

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

  // PUB-BR-02

  // PUB-HP-01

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

  // PUB-BR-01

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

  // PUB-HP-07

  // PUB-HP-06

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

  // PUB-HP-03

  // PUB-HP-01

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

  // PUB-HP-13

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

  // PUB-HP-05

  // PUB-HP-01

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

  // PUB-HP-11

  // PUB-HP-01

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

  // PUB-HP-02

  // PUB-HP-01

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

  // PUB-HP-14

  // PUB-HP-01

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

  // PUB-CHG-01

  // PUB-HP-01

  // PUB-SUM-04

  // PUB-SUM-01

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

  // PUB-WEL-01

  test('PUB-WEL-01 Welsh home page renders', async ({ publicPage }) => {
    await publicPage.goto(publicUrl('/?locale=cy'));
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText(
      'Help i dalu ffioedd llysoedd a thribiwnlysoedd',
    );
  });

  // PUB-COO-03

  test('PUB-COO-03 Cookie banner can be rejected', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicHomePage.dismissCookies();
    await expect(publicPage.getByRole('button', { name: 'Reject analytics cookies' })).toBeHidden();
  });

  // PUB-STA-03

  // PUB-STA-04

  // PUB-STA-05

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

  // PUB-ET-02

  // PUB-HP-01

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
