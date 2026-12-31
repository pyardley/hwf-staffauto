
import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import {
  answerPublicApplication,
  openPublicApplication,
  referenceFromConfirmation,
  submitPublicSummary,
} from '@support/public/onlineApplication';
import { reachPublicQuestion } from '@support/public/reachQuestion';
import {
  alexTaylor,
  applicantAddress,
  applicantEmail,
  litigationFriend,
  samPartner,
  slashDate,
} from '@support/testData';

test.describe('Public application journeys', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // PUB-HP-08

  // PUB-BR-08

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

  // PUB-HP-09

  // PUB-BR-11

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

  // PUB-HP-10

  // PUB-HP-01

  // PUB-BR-12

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

  // PUB-BR-01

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

  // PUB-BR-04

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

  // PUB-BR-06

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

  // PUB-BR-09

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

  // PUB-ET-01

  // PUB-HP-01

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

  // PUB-SUM-01

  // PUB-HP-01

  test('PUB-SUM-01 The summary lists the single-applicant answers and Change links', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage).toHaveURL(/\/summary/);
    await expect(publicPage.getByRole('heading', { name: 'Check details' })).toBeVisible();
    await expect(publicSummaryPage.valueFor('Fee paid')).toHaveText('No');
    await expect(publicSummaryPage.valueFor('National Insurance number')).toHaveText(alexTaylor.niNumber ?? '');
    await expect(publicSummaryPage.valueFor('Status')).toHaveText('Single');
    await expect(publicSummaryPage.valueFor('Savings and investments')).toHaveText('Less than £4,250');
    await expect(publicSummaryPage.valueFor('Benefits')).toHaveText('Not receiving eligible benefits');
    await expect(publicSummaryPage.valueFor('Children')).toHaveText('No');
    await expect(publicSummaryPage.valueFor('Total income')).toContainText('£5,000');
    await expect(publicSummaryPage.valueFor('Total income')).toContainText('Last calendar month');
    await expect(publicSummaryPage.valueFor('Probate case')).toHaveText('No');
    await expect(publicSummaryPage.valueFor('Claim number')).toHaveText('No');
    await expect(publicSummaryPage.valueFor('Date of birth')).toHaveText(slashDate(alexTaylor));
    await expect(publicSummaryPage.valueFor('Full name')).toHaveText(`${alexTaylor.firstName} ${alexTaylor.lastName}`);
    await expect(publicSummaryPage.valueFor('Address')).toContainText(applicantAddress.postcode);
    await expect(publicSummaryPage.valueFor('Email')).toHaveText(applicantEmail);
    await expect(publicSummaryPage.valueFor('Court or tribunal application')).toHaveText('Online service');
    await expect(publicPage.getByRole('link', { name: /Change/ })).not.toHaveCount(0);
  });

  // PUB-SUM-02

  // PUB-HP-05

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

  // PUB-SUM-03

  // PUB-HP-06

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

  // PUB-SUM-04

  // PUB-SUM-01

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

  // PUB-CHG-02

  // PUB-HP-01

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

  // PUB-CHG-03

  // PUB-HP-01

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

  // PUB-CHG-04

  // PUB-SUM-01

  test('PUB-CHG-04 Each summary Change link opens the matching question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage).toHaveURL(/\/summary/);
    const summaryUrl = publicPage.url();
    const changes = [
      { field: 'Fee paid', path: /\/questions\/fee/ },
      { field: 'National Insurance number', path: /\/questions\/national_insurance/ },
      { field: 'Status', path: /\/questions\/marital_status/ },
      { field: 'Savings and investments', path: /\/questions\/savings_and_investment/ },
      { field: 'Benefits', path: /\/questions\/benefit/ },
      { field: 'Children', path: /\/questions\/dependent/ },
      { field: 'Income type', path: /\/questions\/income_kind/ },
      { field: 'Probate case', path: /\/questions\/probate/ },
      { field: 'Claim number', path: /\/questions\/claim/ },
      { field: 'Date of birth', path: /\/questions\/dob/ },
      { field: 'Full name', path: /\/questions\/personal_detail/ },
      { field: 'Address', path: /\/questions\/applicant_address/ },
      { field: 'Email', path: /\/questions\/contact/ },
      { field: 'Court or tribunal application', path: /\/questions\/apply_type/ },
    ];

    for (const change of changes) {
      await expect(publicSummaryPage.changeLink(change.field)).toBeVisible();
      await publicSummaryPage.change(change.field);
      await expect(publicPage).toHaveURL(change.path);
      await publicPage.goto(summaryUrl);
      await expect(publicPage).toHaveURL(/\/summary/);
    }

    // The income row is labelled Total income. Its Change link is named Change income.
    await publicPage.getByRole('link', { name: 'Change income', exact: true }).click();
    await expect(publicPage).toHaveURL(/\/questions\/income_period/);
    await publicPage.goto(summaryUrl);
    await expect(publicPage).toHaveURL(/\/summary/);
  });

  // PUB-CON-01

  // PUB-HP-01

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

  // PUB-CON-02

  // PUB-HP-03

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

  // PUB-CON-03

  // PUB-HP-04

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

  // PUB-CON-04

  // PUB-HP-01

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
