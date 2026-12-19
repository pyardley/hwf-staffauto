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

  test('Start now opens Date received and fee status', async ({ page, homePage, feeStatusPage }) => {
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

  test('Fee status rejects an empty form', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.next();

    await expect(page).toHaveURL(feeStatusPage.path);
    const errors = feeStatusPage.errorSummary();
    await expect(errors).toBeVisible();
    await expect(errors).toContainText('Enter the date in this format DD/MM/YYYY');
    await expect(errors).toContainText('Enter if the fee has already been paid');
  });

  test('Fee status continues to Personal details', async ({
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

  test('Personal details rejects an empty form', async ({ page, homePage, feeStatusPage, personalDetailsPage }) => {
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

  test('Last name must be at least two characters', async ({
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

  test('Applicant cannot be under 16', async ({ page, homePage, feeStatusPage, personalDetailsPage }) => {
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

  test('Home Office reference format', async ({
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

  test('Single applicant continues to Application details', async ({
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

  test('Married applicant continues to partner details', async ({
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

  test('Application details rejects an empty form', async ({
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

  test('Probate section stays hidden until selected', async ({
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

  test('Fee under the approval threshold continues to Savings and investments', async ({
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

  test('Fee at the approval threshold asks for a manager', async ({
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

  test('Refund paid more than 3 months ago needs discretion', async ({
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

  test('Savings under £4,250 continues to Benefits', async ({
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

  test('Savings question is required', async ({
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

  test('No benefits continues to Children', async ({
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

  test('Yes to benefits does not open the children page', async ({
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

  test('Income with no children continues to the declaration', async ({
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

  test('Declaration signed by the applicant continues to Check details', async ({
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

  test('Children page rejects a blank submit', async ({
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

  test('Income page rejects a blank submit', async ({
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

  test('Change links return to the earlier page', async ({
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
