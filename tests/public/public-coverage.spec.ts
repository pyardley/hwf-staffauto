import { expect, Page } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import { ChecklistPage } from '@pages/public/ChecklistPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import {
  answerPublicApplication,
  openPublicApplication,
} from '@support/public/onlineApplication';
import { reachPublicQuestion } from '@support/public/reachQuestion';
import { answerWelshPublicApplication, startWelshPublicApplication } from '@support/public/welshApplication';
import {
  alexTaylor,
  applicantAddress,
  applicantEmail,
  litigationFriend,
  samPartner,
} from '@support/testData';

test.describe('Public application coverage', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // PUB-TAB-01

  test('PUB-TAB-01 Two applications in one browser keep their own answers', async ({ context, publicPage }) => {
    const first = await startTab(publicPage);
    const secondPage = await context.newPage();
    secondPage.setDefaultTimeout(30_000);
    secondPage.setDefaultNavigationTimeout(30_000);
    try {
      const second = await startTab(secondPage);
      await first.questions.answerFeeNotPaid();
      await first.questions.answerFormName('N1');
      await second.questions.answerFeeNotPaid();
      await second.questions.answerFormName('C100');

      await expect(first.page).toHaveURL(/\/questions\/applying_on_behalf/);
      await expect(second.page).toHaveURL(/\/questions\/applying_on_behalf/);
      await first.questions.back();
      await expect(first.page.locator('#form_name_identifier')).toHaveValue('N1');
      await second.questions.back();
      await expect(second.page.locator('#form_name_identifier')).toHaveValue('C100');

      await first.questions.answerFormName('N1');
      await finishFromApplyingOnBehalf(first.page, first.questions);
      await second.questions.answerFormName('C100');
      await finishFromApplyingOnBehalf(second.page, second.questions);

      await expect(first.page.getByText('N1')).toBeVisible();
      await expect(second.page.getByText('C100')).toBeVisible();
      await expect(first.page.getByText('C100')).toHaveCount(0);
      await expect(second.page.getByText('N1')).toHaveCount(0);
    } finally {
      await secondPage.close();
    }
  });

  // PUB-NAV-01

  test('PUB-NAV-01 Go to previous page keeps the earlier public answers', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'form_name');
    await questionPage.answerFormName('C100');
    await expect(publicPage).toHaveURL(/\/questions\/applying_on_behalf/);
    await questionPage.back();
    await expect(publicPage).toHaveURL(/\/questions\/form_name/);
    await expect(publicPage.locator('#form_name_identifier')).toHaveValue('C100');
    await questionPage.back();
    await expect(publicPage).toHaveURL(/\/questions\/fee/);
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeChecked();
  });

  // PUB-SUM-07

  test('PUB-SUM-07 A married summary shows partner values and Change links', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { married: true });
    await expect(publicSummaryPage.valueFor('Status')).toHaveText('Married or living with someone and sharing an income');
    await expect(publicPage.getByText(`${samPartner.firstName} ${samPartner.lastName}`)).toBeVisible();
    await expect(publicPage.getByText(samPartner.niNumber ?? '')).toBeVisible();
    await publicSummaryPage.change('Status');
    await expect(publicPage).toHaveURL(/\/questions\/marital_status/);
  });

  // PUB-SUM-08

  test('PUB-SUM-08 Litigation friend and legal representative summaries show those details', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { representative: true });
    await expect(publicPage.getByText('Litigation friend details')).toBeVisible();
    await expect(publicPage.getByText(`${litigationFriend.firstName} ${litigationFriend.lastName}`)).toBeVisible();
    await publicPage.getByRole('link', { name: /Change/ }).first().waitFor();

    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { legalRepresentative: true });
    await expect(publicPage.getByText('Legal representative details', { exact: true })).toBeVisible();
    await expect(publicPage.getByText(`${litigationFriend.firstName} ${litigationFriend.lastName}`)).toBeVisible();
    await expect(publicPage.getByText('Solicitor')).toBeVisible();
    await publicPage.getByRole('link', { name: 'Change legal representative details' }).nth(1).click();
    await expect(publicPage).toHaveURL(/\/questions\/legal_representative_detail/);
  });

  // PUB-SUM-09

  test('PUB-SUM-09 Refund, probate, and Home Office summaries show those answers', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { refund: true });
    await expect(publicSummaryPage.valueFor('Fee paid')).toContainText('Yes, on');
    await publicSummaryPage.change('Fee paid');
    await expect(publicPage).toHaveURL(/\/questions\/fee/);

    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { probate: true });
    await expect(publicSummaryPage.valueFor('Name of deceased')).toHaveText('Jordan Hale');
    await publicSummaryPage.change('Name of deceased');
    await expect(publicPage).toHaveURL(/\/questions\/probate/);

    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, { homeOffice: 'L1234567' });
    await expect(publicPage.getByText('L1234567')).toBeVisible();
  });

  // PUB-SUM-10

  test('PUB-SUM-10 Children, savings between the limits, claim, and form numbers show on the summary', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage, {
      children: 2,
      childAgeBands: ['one', 'two'],
      savings: 'between',
      savingsAmount: '5000',
      formName: 'C100',
      caseNumber: 'CASE123',
    });
    await expect(publicSummaryPage.valueFor('Children')).toContainText('1 (aged 0-13)');
    await expect(publicSummaryPage.valueFor('Children')).toContainText('1 (aged 14 and over)');
    await expect(publicSummaryPage.valueFor('Savings and investments')).toContainText('£5,000');
    await expect(publicPage.getByText('C100')).toBeVisible();
    await expect(publicSummaryPage.valueFor('Claim number')).toHaveText('CASE123');
    await publicSummaryPage.change('Claim number');
    await expect(publicPage).toHaveURL(/\/questions\/claim/);
  });

  // PUB-COO-06

  test('PUB-COO-06 Rejecting cookies and changing Yes back to No saves the preference', async ({
    publicHomePage,
    cookiesPage,
    publicPage,
  }) => {
    await publicHomePage.goto();
    await publicHomePage.dismissCookies();
    await expect(publicPage.getByRole('button', { name: 'Reject analytics cookies' })).toBeHidden();

    await cookiesPage.goto();
    await cookiesPage.save(true);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
    await cookiesPage.goto();
    await cookiesPage.save(false);
    await expect(publicPage.getByText("You've set your cookie preferences")).toBeVisible();
    await cookiesPage.goto();
    await expect(publicPage.getByRole('radio', { name: 'No', exact: true })).toBeChecked();
  });

  // PUB-WEL-06

  test('PUB-WEL-06 A Welsh journey reaches Check your answers and confirmation', async ({
    publicPage,
    questionPage,
  }) => {
    await startWelshPublicApplication(publicPage);
    await answerWelshPublicApplication(publicPage, questionPage);
    await expect(publicPage.getByRole('heading', { name: 'Gwiriwch y manylion' })).toBeVisible();
    await expect(publicPage.getByText(alexTaylor.niNumber ?? '')).toBeVisible();
    await publicPage.getByRole('checkbox', { name: /Fi yw’r ceisydd/ }).check();
    await publicPage.getByRole('button', { name: 'Cael cyfeirnod a pharhau' }).click();
    await expect(publicPage.getByRole('heading', { level: 2, name: /Eich cyfeirnod Help i Dalu Ffioedd yw/ })).toBeVisible();
  });

  // PUB-WEL-07

  test('PUB-WEL-07 Welsh National Insurance validation shows the Welsh error', async ({ publicPage, questionPage }) => {
    await startWelshPublicApplication(publicPage);
    await publicPage.getByRole('radio', { name: 'Nac ydw', exact: true }).check();
    await questionPage.continue();
    await publicPage.getByRole('checkbox', { name: 'Nid oes gen i ffurflen' }).check();
    await questionPage.continue();
    await publicPage.getByRole('radio', { name: 'Nac oes', exact: true }).check();
    await questionPage.continue();
    await publicPage.getByRole('radio', { name: 'Oes', exact: true }).check();
    await questionPage.continue();
    await expect(publicPage).toHaveURL(/\/questions\/national_insurance/);
    await expect(publicPage.getByRole('alert')).toContainText('Rhowch eich rhif Yswiriant Gwladol');
  });
});

async function startTab(page: Page) {
  const homePage = new HomePage(page);
  const checklistPage = new ChecklistPage(page);
  const questions = new QuestionPage(page);
  await homePage.start();
  await checklistPage.continue();
  return { page, questions };
}

async function finishFromApplyingOnBehalf(page: Page, questions: QuestionPage) {
  await questions.answerNotApplyingOnBehalf();
  await questions.answerNationalInsurance(alexTaylor.niNumber ?? '');
  await questions.answerSingle();
  await questions.answerSavings('under-4250');
  await questions.answerBenefitsNo();
  await questions.answerChildren(0);
  await questions.answerIncomeKinds(['wage']);
  await questions.answerMonthlyIncome('5000');
  await questions.answerProbateNo();
  await questions.answerNoCaseNumber();
  await questions.answerDateOfBirth({
    day: alexTaylor.day,
    month: alexTaylor.month,
    year: alexTaylor.year,
  });
  await questions.answerName(alexTaylor.firstName, alexTaylor.lastName);
  await questions.enterAddress(applicantAddress.street, applicantAddress.town, applicantAddress.postcode);
  await questions.answerEmail(applicantEmail);
  await questions.answerOnlineService();
  await expect(page).toHaveURL(/\/summary/);
}
