import { ChecklistPage } from '@pages/public/ChecklistPage';
import { ConfirmationPage } from '@pages/public/ConfirmationPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage } from '@pages/public/SummaryPage';
import { alexTaylor, applicantAddress, applicantEmail, dateParts, friendAddress, litigationFriend } from '@support/testData';

export type PublicApplicationChoices = {
  refund?: boolean;
  representative?: boolean;
  savings?: 'under-4250' | 'over-16000';
  income?: string;
  afterSavings?: () => Promise<void>;
};

export async function openPublicApplication(homePage: HomePage, checklistPage: ChecklistPage) {
  await homePage.start();
  await checklistPage.continue();
}

export async function answerPublicApplication(questions: QuestionPage, choices: PublicApplicationChoices = {}) {
  const savings = choices.savings ?? 'under-4250';
  const today = dateParts(new Date());
  if (choices.refund) {
    await questions.answerFeePaidToday(today);
  } else {
    await questions.answerFeeNotPaid();
  }
  await questions.answerNoForm();
  if (choices.representative) {
    await questions.answerApplyingOnBehalf();
    await questions.chooseLitigationFriend();
    await questions.enterLitigationFriend(
      litigationFriend.firstName,
      litigationFriend.lastName,
      friendAddress,
    );
    await questions.answerOver16();
  } else {
    await questions.answerNotApplyingOnBehalf();
  }
  await questions.answerNationalInsurance(alexTaylor.niNumber ?? '');
  await questions.answerSingle();
  await questions.answerSavings(savings);
  if (choices.afterSavings) {
    await choices.afterSavings();
  }
  await questions.answerBenefitsNo();
  await questions.answerNoChildren();
  await questions.answerWages();
  await questions.answerMonthlyIncome(choices.income ?? '5000');
  await questions.answerProbateNo();
  await questions.answerNoCaseNumber();
  await questions.answerDateOfBirth({
    day: alexTaylor.day,
    month: alexTaylor.month,
    year: alexTaylor.year,
  });
  await questions.answerName(alexTaylor.firstName, alexTaylor.lastName);
  await questions.enterAddress(applicantAddress.street, applicantAddress.town, applicantAddress.postcode);
  if (!choices.representative) {
    await questions.answerEmail(applicantEmail);
  }
  // A refund skips paper-or-online only from the email question. A
  // representative never sees that question, so the address step still asks it.
  if (!choices.refund || choices.representative) {
    await questions.answerOnlineService();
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
  await summaryPage.signAsApplicantOrFriend();
  await summaryPage.submit();
}
