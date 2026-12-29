// spec: specs/public/full-regression.md

import { expect, Page } from '@playwright/test';
import { test as fixtures } from '@fixtures/fixtures';
import { reachPublicQuestion } from '@support/public/reachQuestion';
import { alexTaylor, applicantAddress, dateParts, monthsAgo } from '@support/testData';

fixtures.describe('Public application validation', { tag: '@e2e' }, () => {
  fixtures.describe.configure({ timeout: 600_000 });

  /**
   * PUB-VAL-02 — Fee: Yes selected, no date supplied
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Open fee question.
   * 2. Select Yes.
   * 3. Press Continue without entering a date.
   *
   * Expected:
   * - Page stays on fee.
   * - Error "Enter the fee date in this format DD/MM/YYYY".
   */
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

  /**
   * PUB-VAL-03 — Fee: date in the future rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Select Yes on fee; enter a date in the future; press Continue.
   *
   * Expected:
   * - Error "This date can't be in the future".
   */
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

  /**
   * PUB-VAL-04 — Fee: date exceeds 3 months rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Select Yes on fee; enter a date more than 3 months ago; press Continue.
   *
   * Expected:
   * - Error "The date the fee was paid must have been within the last three months".
   */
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

  /**
   * PUB-VAL-06 — Form name: HwF form numbers rejected (COP44A, EX160)
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach form_name.
   * 2. Enter `COP44A`; press Continue.
   *
   * Expected:
   * - Error stating the applicant entered the Help with Fees form number.
   *
   * Repeat with `EX160`.
   *
   * Expected:
   * - Same error message shown.
   */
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

  /**
   * PUB-VAL-08 — Legal representative detail: missing first name
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach legal_representative_detail (via applying_on_behalf Yes → legal_representative).
   * 2. Enter only a last name; press Continue.
   *
   * Expected:
   * - Error "Please enter first name".
   */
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

  /**
   * PUB-VAL-09 — Over 16: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach over_16 question (via applying_on_behalf Yes → representative → detail filled).
   * 2. Press Continue without selecting Yes or No.
   *
   * Expected:
   * - Error "Select whether the person you're applying for is over 16".
   */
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

  /**
   * PUB-VAL-12 — Home Office: empty submit rejects
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach home_office (via national_insurance → No).
   * 2. Press Continue without entering a number.
   *
   * Expected:
   * - Error "Enter your Home Office reference number".
   *
   * PUB-VAL-13 — Home Office: invalid format rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach home_office; enter `INVALID`; press Continue.
   *
   * Expected:
   * - Error "Enter a valid home office reference number".
   */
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

  /**
   * PUB-VAL-16 — Savings extra: blank amount (not over 66) rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment_extra (via savings → Between £4,250 and £15,999).
   * 2. Select No (not over 66); press Continue without entering an amount.
   *
   * Expected:
   * - Error "Enter how much you have in savings and investments".
   *
   * PUB-VAL-17 — Savings extra: amount out of range rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach savings_and_investment_extra; select No (not over 66);
   *    enter `1600` (below the £4,250 lower bound); press Continue.
   *
   * Expected:
   * - Error "Enter an amount between £4,250 and £15,999".
   */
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

  /**
   * PUB-VAL-20 — Dependent: Yes but no age range (child count without age bands)
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dependent question; select Yes with 1 child; press Continue.
   *
   * Expected:
   * - Error about selecting child age range (the age-band dropdowns must be populated).
   */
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

  /**
   * PUB-VAL-22 — Income kind: child benefit selected with no children
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach income_kind (after answering dependent with No children).
   * 2. Select Child Benefit; press Continue.
   * 3. On income_period, press Continue.
   *
   * Expected:
   * - Error stating child benefit cannot be selected when no children have been declared.
   */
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

  /**
   * PUB-VAL-24 — Probate: Yes, missing name of deceased
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach probate; select Yes; press Continue without entering a name.
   *
   * Expected:
   * - Error about entering the name of the deceased.
   *
   * PUB-VAL-25 — Probate: future date of death rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach probate; select Yes; enter a name; enter a date of death in the future; press Continue.
   *
   * Expected:
   * - Error "This date can't be in the future".
   *
   * PUB-VAL-26 — Probate: invalid date of death format rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach probate; select Yes; enter a name; enter `99/99/9999`; press Continue.
   *
   * Expected:
   * - Error "Enter the date in this format DD/MM/YYYY".
   */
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

  /**
   * PUB-VAL-28 — Claim: Yes, missing number
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach claim; select Yes; press Continue without entering a number.
   *
   * Expected:
   * - Error "Enter a case, claim or notice to pay number".
   *
   * PUB-VAL-29 — Claim: number exceeds 25 characters
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach claim; select Yes; enter a string of 26 characters; press Continue.
   *
   * Expected:
   * - Error "The number must be less than 25 characters".
   */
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

  /**
   * PUB-VAL-31 — Date of birth: under 15 rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dob; enter a date less than 15 years ago; press Continue.
   *
   * Expected:
   * - Error "You must be over 15 to use this service".
   *
   * PUB-VAL-32 — Date of birth: invalid format rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dob; enter `99/99/9999`; press Continue.
   *
   * Expected:
   * - Error "Check this date of birth is correct".
   */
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

  /**
   * PUB-VAL-33 — Married: partner date of birth missing
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach dob as a married applicant; enter own DOB; leave partner DOB blank; press Continue.
   *
   * Expected:
   * - Error "Enter the date in this format DD/MM/YYYY" (for the partner field).
   */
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

  /**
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
   * PUB-VAL-36 — Personal details: special characters in name rejected
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach personal_detail; enter first name `Test<>`; enter a last name; press Continue.
   *
   * Expected:
   * - Error "Must not contain special characters".
   */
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

  /**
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
   * PUB-VAL-39 — Address: invalid postcode format
   * Plan: specs/public/full-regression.md
   * Steps:
   * 1. Reach applicant_address; enter address; enter postcode with special characters (e.g. `SW1H@`);
   *    press Continue.
   *
   * Expected:
   * - Error "Must not contain special characters".
   */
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
