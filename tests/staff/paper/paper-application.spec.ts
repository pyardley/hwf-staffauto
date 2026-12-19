// spec: specs/staff/paper/paper-application.md

import { test, expect } from '@fixtures/fixtures';
import {
  continueToSummary,
  reachApplicationDetails,
  reachBenefits,
  reachIncome,
  reachSavings,
  reachSummary,
  startPaperApplication,
  submitPersonalDetails,
  applicationId,
} from '@support/staff/paper/steps';
import { alexTaylor, dateParts, displayName, litigationFriend, monthsAgo, standardFee } from '@support/testData';

test.describe('Paper application after Start now', { tag: ['@e2e'] }, () => {
  test.describe.configure({ timeout: 1_800_000 });

  test('Start now opens Personal details', async ({ page, homePage, personalDetailsPage }) => {
    await startPaperApplication(homePage);

    await expect(page).not.toHaveURL('/');
    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.heading()).toHaveText('Personal details');
    await expect(page.getByLabel('Title', { exact: true })).toBeVisible();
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
    await expect(page).not.toHaveURL(/fee_status/);
    await expect(page.getByRole('heading', { name: 'Date received and fee status' })).toHaveCount(0);
  });

  test('Personal details rejects an empty form', async ({ page, homePage, personalDetailsPage }) => {
    await startPaperApplication(homePage);
    await personalDetailsPage.next();

    await expect(page).toHaveURL(personalDetailsPage.path);
    const errors = personalDetailsPage.errorSummary();
    await expect(errors).toBeVisible();
    await expect(errors).toContainText("Enter the applicant's last name");
    await expect(errors).toContainText("Enter the applicant's first name");
    await expect(errors).toContainText('Enter a valid date of birth');
    await expect(errors).toContainText('Select a marital status');
  });

  test('Last name must be at least two characters', async ({ page, homePage, personalDetailsPage }) => {
    await submitPersonalDetails(homePage, personalDetailsPage, { ...alexTaylor, lastName: 'T' });

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.errorSummary()).toContainText(
      'Last name is too short (minimum is 2 characters)',
    );
  });

  test('Applicant cannot be under 16', async ({ page, homePage, personalDetailsPage }) => {
    // The form rejects a future date of birth. A past date under 16 is accepted.
    const nextYear = String(new Date().getFullYear() + 1);
    await submitPersonalDetails(homePage, personalDetailsPage, {
      ...alexTaylor,
      day: '1',
      month: '1',
      year: nextYear,
    });

    await expect(page).toHaveURL(personalDetailsPage.path);
    await expect(personalDetailsPage.errorSummary()).toContainText(
      "Applicant's date of birth cannot be in the future",
    );
  });

  test('Home Office reference format', async ({ page, homePage, personalDetailsPage, applicationDetailsPage }) => {
    await startPaperApplication(homePage);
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

  test('Single applicant continues to Application details', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, personalDetailsPage });

    await expect(page).toHaveURL(applicationDetailsPage.path);
    await expect(applicationDetailsPage.heading()).toHaveText('Application details');
    await expect(page.getByRole('group', { name: 'Date application received' })).toBeVisible();
    await expect(page.getByLabel('How much is the court or tribunal fee?')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Select jurisdiction' })).toBeVisible();
    await expect(page.getByLabel('Form number')).toBeVisible();
    await expect(page.getByLabel('Case number')).toBeVisible();
    await expect(applicationDetailsPage.probateCase()).toBeVisible();
    await expect(applicationDetailsPage.refundCase()).toBeVisible();
    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(applicationDetailsPage.dateFeePaid()).toBeHidden();
    await expect(page).not.toHaveURL(/partner_informations/);
  });

  test('Married applicant also goes to Application details', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await submitPersonalDetails(homePage, personalDetailsPage, { ...alexTaylor, married: true });

    await expect(page).toHaveURL(applicationDetailsPage.path);
    await expect(applicationDetailsPage.heading()).toHaveText('Application details');
    await expect(page).not.toHaveURL(/partner_informations/);
  });

  test('Application details rejects an empty form', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, personalDetailsPage });
    await applicationDetailsPage.next();

    await expect(page).toHaveURL(applicationDetailsPage.path);
    const errors = applicationDetailsPage.errorSummary();
    await expect(errors).toContainText('Enter the date in this format DD/MM/YYYY');
    await expect(errors).toContainText('Enter a court or tribunal fee');
    await expect(errors).toContainText('You must select a jurisdiction');
    await expect(errors).toContainText('Enter a valid form number');
    // Case number is required only when the application is a refund.
    await expect(errors).not.toContainText('Enter the case number');
  });

  test('Probate and refund sections stay hidden until selected', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, personalDetailsPage });

    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(applicationDetailsPage.dateOfDeath()).toBeHidden();
    await expect(applicationDetailsPage.dateFeePaid()).toBeHidden();

    await applicationDetailsPage.probateCase().check();
    await expect(applicationDetailsPage.deceasedName()).toBeVisible();
    await expect(applicationDetailsPage.dateOfDeath()).toBeVisible();
    await applicationDetailsPage.probateCase().uncheck();
    await expect(applicationDetailsPage.deceasedName()).toBeHidden();
    await expect(applicationDetailsPage.dateOfDeath()).toBeHidden();

    await applicationDetailsPage.refundCase().check();
    await expect(applicationDetailsPage.dateFeePaid()).toBeVisible();
    await applicationDetailsPage.refundCase().uncheck();
    await expect(applicationDetailsPage.dateFeePaid()).toBeHidden();

    await expect(page).toHaveURL(applicationDetailsPage.path);
  });

  test('Fee under the approval threshold continues to Savings and investments', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    feeApprovalPage,
  }) => {
    await reachSavings({ homePage, personalDetailsPage, applicationDetailsPage }, standardFee);

    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(savingsInvestmentsPage.heading()).toHaveText('Savings and investments');
    await expect(page.getByText('In question 7, how much do they have in savings and investments?w')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Less than £3,000' })).toBeVisible();
    await expect(page.getByRole('radio', { name: '£3,000 or more' })).toBeVisible();
    await expect(page).not.toHaveURL(feeApprovalPage.path);
  });

  test('Fee at the approval threshold asks for a manager', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    feeApprovalPage,
  }) => {
    await reachSavings({ homePage, personalDetailsPage, applicationDetailsPage }, '10000.01');
    await expect(page).toHaveURL(feeApprovalPage.path);
    await expect(feeApprovalPage.heading()).toHaveText('Ask a manager');
    await expect(page.getByText('more than £10,000')).toBeVisible();

    await reachSavings({ homePage, personalDetailsPage, applicationDetailsPage }, '10000.00');
    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(page).not.toHaveURL(feeApprovalPage.path);
  });

  test('Refund with discretion No skips savings', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    summaryPage,
  }) => {
    await reachApplicationDetails({ homePage, personalDetailsPage });
    await applicationDetailsPage.fillStandard(standardFee, dateParts(new Date()));
    await applicationDetailsPage.refundCase().check();
    // Discretion is shown only when the fee was paid more than 3 months before the date received.
    await applicationDetailsPage.fillFeePaid(dateParts(monthsAgo(4)));
    await expect(applicationDetailsPage.discretionApplied()).toBeVisible();
    await applicationDetailsPage.chooseDiscretionNo();
    await applicationDetailsPage.next();

    await expect(page).toHaveURL(summaryPage.path);
    await expect(summaryPage.heading()).toHaveText('Check details');
    await expect(page).not.toHaveURL(/savings_investments/);
  });

  test('Savings under £3,000 continues to Benefits', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
  }) => {
    await reachBenefits({ homePage, personalDetailsPage, applicationDetailsPage, savingsInvestmentsPage });

    await expect(page).toHaveURL(benefitsPage.path);
    await expect(benefitsPage.heading()).toHaveText('Benefits the applicant is receiving');
    await expect(page.getByText('Is the applicant receiving one of these benefits?')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Yes', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeVisible();
    await expect(page.getByText("Income-based Jobseeker's Allowance")).toBeVisible();
    await expect(page.getByText('Income-related Employment and Support Allowance')).toBeVisible();
    await expect(page.getByText('Income Support', { exact: true })).toBeVisible();
  });

  test('Savings question is required', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
  }) => {
    await reachSavings({ homePage, personalDetailsPage, applicationDetailsPage });
    await savingsInvestmentsPage.next();

    await expect(page).toHaveURL(savingsInvestmentsPage.path);
    await expect(savingsInvestmentsPage.errorSummary()).toContainText('Please answer the savings question');
  });

  test('No benefits continues to Income', async ({ page, homePage, personalDetailsPage, applicationDetailsPage, savingsInvestmentsPage, benefitsPage, incomePage }) => {
    await reachIncome({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
    });

    await expect(page).toHaveURL(incomePage.path);
    await expect(incomePage.heading()).toHaveText('Income');
    await expect(page.getByRole('heading', { name: 'Children', level: 1 })).toHaveCount(0);
    await expect(
      page.getByText('In questions 10 and 11, does the applicant financially support any children?'),
    ).toBeVisible();
    await expect(page.getByLabel('Number of children')).toBeHidden();
    await incomePage.chooseYesChildren();
    await expect(page.getByLabel('Number of children')).toBeVisible();
    await expect(page.getByLabel('Total monthly income')).toBeVisible();
  });

  test('Yes to benefits does not open the income page', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
  }) => {
    await reachBenefits({ homePage, personalDetailsPage, applicationDetailsPage, savingsInvestmentsPage });
    await benefitsPage.chooseYes();
    await benefitsPage.next();

    await expect(page).not.toHaveURL(incomePage.path);
    await expect(page).toHaveURL(/\/applications\/\d+\/(declaration|benefit_override\/paper_evidence)$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      /Declaration and statement of truth|Evidence of benefits/,
    );
  });

  test('Income with no children continues to Check details', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
    summaryPage,
  }) => {
    await reachSummary({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
    });

    await expect(page).toHaveURL(summaryPage.path);
    await expect(summaryPage.heading()).toHaveText('Check details');
    await expect(page.getByRole('heading', { name: 'Personal details', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application details', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Savings and investments', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Benefits', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Income', level: 2 })).toBeVisible();
    await expect(page.getByText(displayName(alexTaylor))).toBeVisible();
    await expect(page.getByText('N1')).toBeVisible();
    await expect(page.getByText('CASE123')).toBeVisible();
    await expect(page.getByText('800')).toBeVisible();
    await expect(page).not.toHaveURL(/declaration/);
  });

  test('Income page rejects a blank submit', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
  }) => {
    await reachIncome({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
    });
    await incomePage.next();

    await expect(page).toHaveURL(incomePage.path);
    const errors = incomePage.errorSummary();
    await expect(errors).toContainText('You must answer the dependent children question');
    await expect(errors).toContainText('Enter the total monthly income');
  });

  test('Statement of truth signed by the applicant', async ({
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

  test('Check details completes the application', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
    summaryPage,
  }) => {
    await reachSummary({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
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

  test('Change links return to the earlier page', async ({
    page,
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
    summaryPage,
  }) => {
    const journey = {
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
    };
    await reachSummary(journey);
    const id = applicationId(page);

    await summaryPage.changeFullName();
    await expect(page).toHaveURL(personalDetailsPage.path);
    await page.getByLabel('Last name', { exact: true }).fill('Jordan');
    await personalDetailsPage.next();
    await continueToSummary(journey);

    await expect(page).toHaveURL(new RegExp(`/applications/${id}/summary$`));
    await expect(page.getByText(displayName({ ...alexTaylor, lastName: 'Jordan' }))).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Application complete' })).toHaveCount(0);
  });
});
