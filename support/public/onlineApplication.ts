import { ChecklistPage } from '@pages/public/ChecklistPage';
import { ConfirmationPage } from '@pages/public/ConfirmationPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage } from '@pages/public/SummaryPage';
import {
  alexTaylor,
  applicantAddress,
  applicantEmail,
  dateParts,
  friendAddress,
  litigationFriend,
  samPartner,
} from '@support/testData';

export type PublicApplicationChoices = {
  refund?: boolean;
  representative?: boolean;
  legalRepresentative?: boolean;
  married?: boolean;
  savings?: 'under-4250' | 'between' | 'over-16000';
  savingsAmount?: string;
  over66?: boolean;
  benefits?: boolean;
  children?: number;
  childAgeBands?: Array<'one' | 'two'>;
  incomeKinds?: string[];
  partnerIncomeKinds?: string[];
  income?: string;
  incomePeriod?: 'last-month' | 'average';
  probate?: boolean;
  caseNumber?: string;
  niNumber?: string;
  homeOffice?: string;
  paper?: boolean;
  formName?: string;
  employmentTribunalClaim?: string;
  under16?: boolean;
  afterSavings?: () => Promise<void>;
};

export async function openPublicApplication(homePage: HomePage, checklistPage: ChecklistPage) {
  await homePage.start();
  await checklistPage.continue();
}

export type PublicQuestion =
  | 'fee'
  | 'form_name'
  | 'applying_on_behalf'
  | 'legal_representative'
  | 'legal_representative_detail'
  | 'over_16'
  | 'national_insurance'
  | 'home_office'
  | 'marital_status'
  | 'partner_national_insurance'
  | 'savings_and_investment'
  | 'savings_and_investment_extra'
  | 'benefit'
  | 'dependent'
  | 'income_kind'
  | 'income_period'
  | 'probate'
  | 'claim'
  | 'dob'
  | 'personal_detail'
  | 'applicant_address'
  | 'contact'
  | 'apply_type';

export async function answerPublicApplication(questions: QuestionPage, choices: PublicApplicationChoices = {}) {
  await walkPublicApplication(questions, choices);
}

export async function walkPublicApplication(
  questions: QuestionPage,
  choices: PublicApplicationChoices = {},
  stopAt?: PublicQuestion,
) {
  const savings = choices.savings ?? 'under-4250';
  const today = dateParts(new Date());
  const married = choices.married ?? false;
  const representative = Boolean(choices.representative || choices.legalRepresentative);
  if (stopAt === 'fee') {
    return;
  }
  if (choices.refund) {
    await questions.answerFeePaidToday(today);
  } else {
    await questions.answerFeeNotPaid();
  }
  if (stopAt === 'form_name') {
    return;
  }
  if (choices.formName) {
    await questions.answerFormName(choices.formName);
  } else {
    await questions.answerNoForm();
  }
  if (stopAt === 'applying_on_behalf') {
    return;
  }
  if (representative) {
    await questions.answerApplyingOnBehalf();
    if (stopAt === 'legal_representative') {
      return;
    }
    if (choices.legalRepresentative) {
      await questions.chooseLegalRepresentative();
    } else {
      await questions.chooseLitigationFriend();
    }
    if (stopAt === 'legal_representative_detail') {
      return;
    }
    if (choices.legalRepresentative) {
      await questions.enterLegalRepresentative(
        litigationFriend.firstName,
        litigationFriend.lastName,
        applicantEmail,
        'Hale and Co',
        friendAddress,
      );
    } else {
      await questions.enterLitigationFriend(
        litigationFriend.firstName,
        litigationFriend.lastName,
        friendAddress,
      );
    }
    if (stopAt === 'over_16') {
      return;
    }
    if (choices.under16) {
      await questions.answerUnder16();
    } else {
      await questions.answerOver16();
    }
  } else {
    await questions.answerNotApplyingOnBehalf();
  }
  if (!choices.under16) {
    if (stopAt === 'national_insurance') {
      return;
    }
    if (choices.homeOffice) {
      await questions.answerNoNationalInsurance();
      if (stopAt === 'home_office') {
        return;
      }
      await questions.answerHomeOffice(choices.homeOffice);
    } else {
      await questions.answerNationalInsurance(choices.niNumber ?? alexTaylor.niNumber ?? '');
    }
  }
  if (stopAt === 'marital_status') {
    return;
  }
  if (married) {
    await questions.answerMarried();
    if (stopAt === 'partner_national_insurance') {
      return;
    }
    await questions.answerPartnerNationalInsurance(samPartner.niNumber ?? '');
  } else {
    await questions.answerSingle();
  }
  if (stopAt === 'savings_and_investment') {
    return;
  }
  await questions.answerSavings(savings);
  if (savings === 'between') {
    if (stopAt === 'savings_and_investment_extra') {
      return;
    }
    await questions.answerSavingsExtra(choices.savingsAmount ?? '5000', choices.over66 ?? false);
  }
  if (choices.afterSavings) {
    await choices.afterSavings();
  }
  const skipBenefits = Boolean(choices.homeOffice || choices.under16);
  if (!skipBenefits) {
    if (stopAt === 'benefit') {
      return;
    }
    if (choices.benefits) {
      await questions.answerBenefitsYes();
    } else {
      await questions.answerBenefitsNo();
    }
  }
  if (!choices.benefits) {
    if (stopAt === 'dependent') {
      return;
    }
    await questions.answerChildren(choices.children ?? 0, choices.childAgeBands ?? 'one');
    if (stopAt === 'income_kind') {
      return;
    }
    const applicantKinds = choices.incomeKinds ?? ['wage'];
    const partnerKinds = married ? (choices.partnerIncomeKinds ?? ['wage']) : [];
    await questions.answerIncomeKinds(applicantKinds, partnerKinds);
    if (stopAt === 'income_period') {
      return;
    }
    await questions.answerMonthlyIncome(choices.income ?? '5000', choices.incomePeriod ?? 'last-month');
  }
  if (stopAt === 'probate') {
    return;
  }
  if (choices.probate) {
    await questions.answerProbateYes('Jordan Hale', today);
  } else {
    await questions.answerProbateNo();
  }
  if (stopAt === 'claim') {
    return;
  }
  if (choices.employmentTribunalClaim) {
    await questions.answerEmploymentTribunalClaim(choices.employmentTribunalClaim);
  } else if (choices.caseNumber) {
    await questions.answerCaseNumber(choices.caseNumber);
  } else {
    await questions.answerNoCaseNumber();
  }
  if (stopAt === 'dob') {
    return;
  }
  const applicantDob = choices.over66
    ? { day: '15', month: '6', year: String(new Date().getFullYear() - 70) }
    : { day: alexTaylor.day, month: alexTaylor.month, year: alexTaylor.year };
  await questions.answerDateOfBirth(
    applicantDob,
    married
      ? { day: samPartner.day, month: samPartner.month, year: samPartner.year }
      : undefined,
  );
  if (stopAt === 'personal_detail') {
    return;
  }
  await questions.answerName(
    alexTaylor.firstName,
    alexTaylor.lastName,
    married ? { firstName: samPartner.firstName, lastName: samPartner.lastName } : undefined,
  );
  if (stopAt === 'applicant_address') {
    return;
  }
  await questions.enterAddress(applicantAddress.street, applicantAddress.town, applicantAddress.postcode);
  if (!representative) {
    if (stopAt === 'contact') {
      return;
    }
    await questions.answerEmail(applicantEmail);
  }
  if (stopAt === 'apply_type') {
    return;
  }
  // A refund skips paper-or-online only from the email question. A
  // representative never sees that question, so the address step still asks it.
  if (!choices.refund || representative) {
    if (choices.paper) {
      await questions.answerPaperService();
    } else {
      await questions.answerOnlineService();
    }
  }
}

export async function referenceFromConfirmation(confirmationPage: ConfirmationPage) {
  const heading = confirmationPage.referenceHeading();
  const text = await heading.innerText();
  const match = text.toUpperCase().match(/HWF(?:-[A-Z0-9]{3})+/);
  if (!match) {
    throw new Error(`No Help with Fees reference in "${text}"`);
  }
  return match[0];
}

export async function submitPublicSummary(summaryPage: SummaryPage) {
  await sendSummary(summaryPage);
  const confirmation = summaryPage.page.getByRole('heading', {
    level: 2,
    name: /Your Help with Fees reference number is/,
  });
  await confirmation.waitFor({ state: 'visible' });
}

async function sendSummary(summaryPage: SummaryPage) {
  await summaryPage.sign();
  await summaryPage.submit();
}
