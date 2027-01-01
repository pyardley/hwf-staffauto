
import { expect, Page } from '@playwright/test';
import { test as fixtures } from '@fixtures/fixtures';
import { reachPublicQuestion } from '@support/public/reachQuestion';
import { alexTaylor, applicantAddress, dateParts, monthsAgo } from '@support/testData';

fixtures.describe('Public application validation', { tag: '@e2e' }, () => {
  fixtures.describe.configure({ timeout: 600_000 });

  // PUB-VAL-02

  fixtures('PUB-VAL-02 Fee Yes with no date stays on the fee question', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'fee');
    await questionPage.chooseFeePaid();
    await questionPage.continue();
    await expectRejected(publicPage, 'fee', 'Enter the date in this format DD/MM/YYYY');
  });

  // PUB-VAL-03

  fixtures('PUB-VAL-03 A future fee date is rejected', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'fee');
    await questionPage.chooseFeePaid();
    await questionPage.fillFeeDate(dateParts(daysFromNow(2)));
    await questionPage.continue();
    await expectRejected(publicPage, 'fee', "This date can't be in the future");
  });

  // PUB-VAL-04

  fixtures('PUB-VAL-04 A fee date more than three months ago is rejected', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'fee');
    await questionPage.chooseFeePaid();
    await questionPage.fillFeeDate(dateParts(monthsAgo(4)));
    await questionPage.continue();
    await expectRejected(publicPage, 'fee', 'The date the fee was paid must have been within the last three months');
  });

  // PUB-VAL-06

  fixtures('PUB-VAL-06 Help with Fees form numbers are rejected', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'form_name');
    await questionPage.fillFormName('COP44A');
    await questionPage.continue();
    await expectRejected(publicPage, 'form_name', 'You entered the help with fees form number');
    await questionPage.fillFormName('EX160');
    await questionPage.continue();
    await expectRejected(publicPage, 'form_name', 'You entered the help with fees form number');
  });

  // PUB-VAL-08

  fixtures('PUB-VAL-08 Legal representative details reject a missing first name', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'legal_representative_detail', {
      legalRepresentative: true,
    });
    await questionPage.fillLegalRepresentativeLastName('Hale');
    await questionPage.continue();
    await expectRejected(publicPage, 'legal_representative_detail', 'Please enter first name');
  });

  // PUB-VAL-09

  fixtures('PUB-VAL-09 Over 16 rejects an empty submit', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'over_16', {
      representative: true,
    });
    await questionPage.continue();
    await expectRejected(publicPage, 'over_16', "Select whether the person you're applying for is over 16");
  });

  // PUB-VAL-12

  // PUB-VAL-13

  fixtures('PUB-VAL-12 Home Office rejects an empty submit and an invalid format', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'home_office', {
      homeOffice: 'L1234567',
    });
    await questionPage.continue();
    await expectRejected(publicPage, 'home_office', 'Enter your Home Office reference number');
    await questionPage.answerHomeOffice('INVALID');
    await expectRejected(publicPage, 'home_office', 'Enter a valid Home Office reference number');
  });

  // PUB-VAL-16

  // PUB-VAL-17

  fixtures('PUB-VAL-16 Savings extra rejects a blank amount and an amount below the range', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'savings_and_investment_extra', {
      savings: 'between',
    });
    await questionPage.chooseSavingsExtraNotOver66();
    await questionPage.continue();
    await expectRejected(publicPage, 'savings_and_investment_extra', 'Enter how much you have in savings and investments');
    await questionPage.fillSavingsAmount('1600');
    await questionPage.continue();
    await expectRejected(publicPage, 'savings_and_investment_extra', 'Enter an amount between £4,250 and £15,999');
  });

  // PUB-VAL-20

  fixtures('PUB-VAL-20 Children reject a missing age range', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'dependent');
    await questionPage.chooseChildrenCount(1);
    await questionPage.continue();
    await expectRejected(publicPage, 'dependent', "Select the child's age range");
  });

  // PUB-VAL-22

  fixtures('PUB-VAL-22 Child Benefit with no children is rejected', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'income_kind');
    await questionPage.chooseChildBenefit();
    await questionPage.continue();
    await expectRejected(
      publicPage,
      'income_kind',
      'You have declared you receive Child Benefit, however you have not declared any children',
    );
  });

  // PUB-VAL-24

  // PUB-VAL-25

  // PUB-VAL-26

  fixtures('PUB-VAL-24 Probate Yes rejects a missing name, a future date, and an invalid date', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'probate');
    await questionPage.chooseProbateYes();
    await questionPage.continue();
    await expectRejected(publicPage, 'probate', "Please enter the deceased's name");
    await questionPage.fillProbate('Jordan Hale', dateParts(daysFromNow(2)));
    await questionPage.continue();
    await expectRejected(publicPage, 'probate', "This date can't be in the future");
    await questionPage.fillProbate('Jordan Hale', { day: '31', month: '02', year: '2020' });
    await questionPage.continue();
    await expectRejected(publicPage, 'probate', 'Enter the date in this format DD/MM/YYYY');
  });

  // PUB-VAL-28

  // PUB-VAL-29

  fixtures('PUB-VAL-28 Claim Yes rejects a missing number and a number over 25 characters', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'claim');
    await questionPage.chooseClaimYes();
    await questionPage.continue();
    await expectRejected(publicPage, 'claim', "Enter a case, claim, appeal or ‘notice to pay’ number");
    await questionPage.fillClaimNumber('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    await questionPage.continue();
    await expectRejected(publicPage, 'claim', 'The number must be less than 25 characters');
  });

  // PUB-VAL-31

  // PUB-VAL-32

  fixtures('PUB-VAL-31 Date of birth rejects an under-15 date and an invalid date', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'dob');
    await questionPage.fillDateOfBirth(dateParts(yearsAgo(10)));
    await questionPage.continue();
    await expectRejected(publicPage, 'dob', 'You must be over 15 to use this service');
    await questionPage.fillDateOfBirth({ day: '99', month: '99', year: '9999' });
    await questionPage.continue();
    await expectRejected(publicPage, 'dob', 'Enter the date in this format DD/MM/YYYY');
  });

  // PUB-VAL-33

  fixtures('PUB-VAL-33 A married applicant must enter the partner date of birth', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'dob', { married: true });
    await questionPage.fillDateOfBirth({
      day: alexTaylor.day,
      month: alexTaylor.month,
      year: alexTaylor.year,
    });
    await questionPage.continue();
    await expectRejected(publicPage, 'dob', 'Enter the date in this format DD/MM/YYYY');
  });

  // PUB-VAL-34

  // PUB-VAL-35

  // PUB-VAL-36

  fixtures('PUB-VAL-34 Personal details reject a missing name and special characters', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'personal_detail');
    await questionPage.fillName('', alexTaylor.lastName);
    await questionPage.continue();
    await expectRejected(publicPage, 'personal_detail', 'Enter your first name');
    await questionPage.fillName(alexTaylor.firstName, '');
    await questionPage.continue();
    await expectRejected(publicPage, 'personal_detail', 'Enter your last name');
    await questionPage.fillName('Test<>', alexTaylor.lastName);
    await questionPage.continue();
    await expectRejected(publicPage, 'personal_detail', 'Must not contain special characters');
  });

  // PUB-VAL-37

  // PUB-VAL-38

  // PUB-VAL-39

  fixtures('PUB-VAL-37 Address rejects a missing street, a missing postcode, and an invalid postcode', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'applicant_address');
    await questionPage.fillAddress('', applicantAddress.town, applicantAddress.postcode);
    await questionPage.continue();
    await expectRejected(publicPage, 'applicant_address', 'Enter your house number and street');
    await questionPage.fillAddress(applicantAddress.street, applicantAddress.town, '');
    await questionPage.continue();
    await expectRejected(publicPage, 'applicant_address', 'Enter your postcode');
    await questionPage.fillAddress(applicantAddress.street, applicantAddress.town, 'SW1H@');
    await questionPage.continue();
    await expectRejected(publicPage, 'applicant_address', 'Must not contain special characters');
  });

  // PUB-VAL-43

  fixtures('PUB-VAL-43 Contact rejects an invalid email and feedback without an email', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'contact');
    await questionPage.fillContactEmail('notanemail');
    await questionPage.continue();
    await expectRejected(publicPage, 'contact', 'Please enter a valid email address');
    await questionPage.fillContactEmail('');
    await questionPage.chooseFeedbackOptIn();
    await questionPage.continue();
    await expectRejected(publicPage, 'contact', 'Enter an email address');
  });

  // PUB-VAL-44

  fixtures('PUB-VAL-44 National Insurance rejects a blank, invalid, and disallowed number', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'national_insurance');
    await questionPage.chooseNationalInsuranceYes();
    await questionPage.continue();
    await expectRejected(publicPage, 'national_insurance', 'Enter your National Insurance number');
    await questionPage.fillNationalInsurance('NOT-A-NI');
    await questionPage.continue();
    await expectRejected(publicPage, 'national_insurance', 'Enter a valid National Insurance number');
    await questionPage.fillNationalInsurance('BG123456A');
    await questionPage.continue();
    await expectRejected(publicPage, 'national_insurance', 'Enter a valid National Insurance number');
  });

  // PUB-VAL-45

  fixtures('PUB-VAL-45 Partner National Insurance rejects a blank, invalid, and disallowed number', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'partner_national_insurance', {
      married: true,
    });
    await questionPage.continue();
    await expectRejected(publicPage, 'partner_national_insurance', "Enter your partner's National Insurance number");
    await questionPage.fillPartnerNationalInsurance('NOT-A-NI');
    await questionPage.continue();
    await expectRejected(publicPage, 'partner_national_insurance', 'Enter a valid National Insurance number');
    await questionPage.fillPartnerNationalInsurance('BG123456A');
    await questionPage.continue();
    await expectRejected(publicPage, 'partner_national_insurance', 'Enter a valid National Insurance number');
  });

  // PUB-VAL-46

  fixtures('PUB-VAL-46 None of the above cannot be combined, and alone it still asks for the income amount', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'income_kind');
    await questionPage.chooseWagesOnly();
    await questionPage.chooseNoneOfTheAbove();
    await expect(publicPage.locator('#income_kind_applicant_wage')).not.toBeChecked();
    await expect(publicPage.locator('#income_kind_applicant_none_of_the_above')).toBeChecked();
    await questionPage.chooseWagesWithNoneOfTheAbove();
    await expect(publicPage.locator('#income_kind_applicant_wage')).toBeChecked();
    await expect(publicPage.locator('#income_kind_applicant_none_of_the_above')).toBeChecked();
    await questionPage.continue();
    await expectRejected(
      publicPage,
      'income_kind',
      "Deselect 'None of the above' if you would like to select any of the other options",
    );
    // A failed submit re-renders with empty income kinds.
    await questionPage.chooseNoneOfTheAbove();
    await questionPage.continue();
    // This environment uses the post-UCD scheme, so None of the above still opens income.
    await expect(publicPage).toHaveURL(/\/questions\/income_period/);
    await expect(publicPage.getByText('None of the above')).toBeVisible();
  });

  // PUB-VAL-47

  fixtures('PUB-VAL-47 Income amount and period reject blanks, a negative amount, and £1,000,000', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'income_period');
    await questionPage.continue();
    await expectRejected(publicPage, 'income_period', 'Enter how much income do you receive');
    await questionPage.fillIncomeAmount('-1');
    await questionPage.chooseIncomePeriod('last-month');
    await questionPage.continue();
    await expectRejected(publicPage, 'income_period', 'Enter an amount between £0 and £1,000,000');
    await questionPage.fillIncomeAmount('1000000');
    await questionPage.continue();
    await expectRejected(publicPage, 'income_period', 'Enter an amount between £0 and £1,000,000');
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'income_period');
    await questionPage.fillIncomeAmount('800');
    await questionPage.continue();
    await expectRejected(
      publicPage,
      'income_period',
      'Select whether this is for the last calendar month or an average for the last three months',
    );
    await questionPage.chooseIncomePeriod('average');
    await questionPage.continue();
    await expect(publicPage).toHaveURL(/\/questions\/probate/);
  });

  // PUB-VAL-48

  fixtures('PUB-VAL-48 Savings extra rejects an amount of £16,000 or more', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'savings_and_investment_extra', {
      savings: 'between',
    });
    await questionPage.chooseSavingsExtraNotOver66();
    await questionPage.fillSavingsAmount('16000');
    await questionPage.continue();
    await expectRejected(
      publicPage,
      'savings_and_investment_extra',
      'Enter an amount between £4,250 and £15,999, or go back to the previous question about your savings',
    );
  });

  // PUB-VAL-49

  fixtures('PUB-VAL-49 Legal representative details reject a missing last name, email, and address', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'legal_representative_detail', {
      legalRepresentative: true,
    });
    await questionPage.fillLegalRepresentativeFirstName('Morgan');
    await questionPage.continue();
    await expectRejected(publicPage, 'legal_representative_detail', 'Please enter last name');
    await questionPage.fillLegalRepresentativeLastName('Hale');
    await questionPage.fillLegalRepresentativeEmail('notanemail');
    await questionPage.continue();
    await expectRejected(publicPage, 'legal_representative_detail', 'Enter a valid email address.');
    await questionPage.fillLegalRepresentativeEmail('');
    await questionPage.continue();
    await expectRejected(publicPage, 'legal_representative_detail', 'Enter your house number and street');
  });
});

async function expectRejected(page: Page, question: string, message: string) {
  await expect(page).toHaveURL(new RegExp(`/questions/${question}`));
  await expect(page.getByRole('alert')).toContainText(message);
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function yearsAgo(years: number) {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  return date;
}
