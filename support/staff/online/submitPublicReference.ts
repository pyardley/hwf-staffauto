import { ChecklistPage } from '@pages/public/ChecklistPage';
import { ConfirmationPage } from '@pages/public/ConfirmationPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage } from '@pages/public/SummaryPage';
import {
  answerPublicApplication,
  openPublicApplication,
  PublicApplicationChoices,
  referenceFromConfirmation,
  submitPublicSummary,
} from '@support/public/onlineApplication';

type PublicJourney = {
  publicHomePage: HomePage;
  checklistPage: ChecklistPage;
  questionPage: QuestionPage;
  publicSummaryPage: SummaryPage;
  publicConfirmationPage: ConfirmationPage;
};

export async function submitPublicReference(pages: PublicJourney, choices: PublicApplicationChoices = {}) {
  await openPublicApplication(pages.publicHomePage, pages.checklistPage);
  await answerPublicApplication(pages.questionPage, choices);
  await submitPublicSummary(pages.publicSummaryPage);
  return referenceFromConfirmation(pages.publicConfirmationPage);
}
