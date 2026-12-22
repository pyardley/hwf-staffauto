import { ChecklistPage } from '@pages/public/ChecklistPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import {
  alexTaylor,
  applicantAddress,
  applicantEmail,
  dateParts,
  friendAddress,
  litigationFriend,
  samPartner,
} from '@support/testData';
import { openPublicApplication, PublicApplicationChoices } from './onlineApplication';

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

export async function reachPublicQuestion(
  homePage: HomePage,
  checklistPage: ChecklistPage,
  questions: QuestionPage,
  stopAt: PublicQuestion,
  choices: PublicApplicationChoices = {},
) {
  await openPublicApplication(homePage, checklistPage);
  if (stopAt === 'fee') {
    return;
  }

  const today = dateParts(new Date());
  const married = choices.married ?? false;
  const representative = Boolean(choices.representative || choices.legalRepresentative);
  const savings = choices.savings ?? 'under-4250';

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
    await questions.answerChildren(choices.children ?? 0);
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
  if (choices.caseNumber) {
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
    married ? { day: samPartner.day, month: samPartner.month, year: samPartner.year } : undefined,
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
}
