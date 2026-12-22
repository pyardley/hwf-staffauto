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

export async function answerPublicApplication(questions: QuestionPage, choices: PublicApplicationChoices = {}) {
  const savings = choices.savings ?? 'under-4250';
  const today = dateParts(new Date());
  const married = choices.married ?? false;
  const representative = Boolean(choices.representative || choices.legalRepresentative);
  if (choices.refund) {
    await questions.answerFeePaidToday(today);
  } else {
    await questions.answerFeeNotPaid();
  }
  if (choices.formName) {
    await questions.answerFormName(choices.formName);
  } else {
    await questions.answerNoForm();
  }
  if (representative) {
    await questions.answerApplyingOnBehalf();
    if (choices.legalRepresentative) {
      await questions.chooseLegalRepresentative();
      await questions.enterLegalRepresentative(
        litigationFriend.firstName,
        litigationFriend.lastName,
        applicantEmail,
        'Hale and Co',
        friendAddress,
      );
    } else {
      await questions.chooseLitigationFriend();
      await questions.enterLitigationFriend(
        litigationFriend.firstName,
        litigationFriend.lastName,
        friendAddress,
      );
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
    if (choices.homeOffice) {
      await questions.answerNoNationalInsurance();
      await questions.answerHomeOffice(choices.homeOffice);
    } else {
      await questions.answerNationalInsurance(choices.niNumber ?? alexTaylor.niNumber ?? '');
    }
  }
  if (married) {
    await questions.answerMarried();
    await questions.answerPartnerNationalInsurance(samPartner.niNumber ?? '');
  } else {
    await questions.answerSingle();
  }
  await questions.answerSavings(savings);
  if (savings === 'between') {
    await questions.answerSavingsExtra(choices.savingsAmount ?? '5000', choices.over66 ?? false);
  }
  if (choices.afterSavings) {
    await choices.afterSavings();
  }
  if (choices.benefits) {
    await questions.answerBenefitsYes();
  } else {
    // A Home Office number or an under-16 applicant skips the benefits question.
    if (!choices.homeOffice && !choices.under16) {
      await questions.answerBenefitsNo();
    }
    await questions.answerChildren(choices.children ?? 0);
    const applicantKinds = choices.incomeKinds ?? ['wage'];
    const partnerKinds = married ? (choices.partnerIncomeKinds ?? ['wage']) : [];
    await questions.answerIncomeKinds(applicantKinds, partnerKinds);
    await questions.answerMonthlyIncome(choices.income ?? '5000', choices.incomePeriod ?? 'last-month');
  }
  if (choices.probate) {
    await questions.answerProbateYes('Jordan Hale', today);
  } else {
    await questions.answerProbateNo();
  }
  if (choices.employmentTribunalClaim) {
    await questions.answerEmploymentTribunalClaim(choices.employmentTribunalClaim);
  } else if (choices.caseNumber) {
    await questions.answerCaseNumber(choices.caseNumber);
  } else {
    await questions.answerNoCaseNumber();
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
  await questions.answerName(
    alexTaylor.firstName,
    alexTaylor.lastName,
    married ? { firstName: samPartner.firstName, lastName: samPartner.lastName } : undefined,
  );
  await questions.enterAddress(applicantAddress.street, applicantAddress.town, applicantAddress.postcode);
  if (!representative) {
    await questions.answerEmail(applicantEmail);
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
  try {
    // The public app posts to the staff app, and that call can time out while
    // the staff process is still busy. One fresh submit is enough once it is free.
    await confirmation.waitFor({ state: 'visible' });
  } catch {
    await summaryPage.page.goBack();
    await sendSummary(summaryPage);
  }
}

async function sendSummary(summaryPage: SummaryPage) {
  await summaryPage.sign();
  await summaryPage.submit();
}
