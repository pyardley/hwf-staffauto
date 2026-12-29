import { ChecklistPage } from '@pages/public/ChecklistPage';
import { HomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import {
  openPublicApplication,
  PublicApplicationChoices,
  PublicQuestion,
  walkPublicApplication,
} from './onlineApplication';

export type { PublicQuestion };

export async function reachPublicQuestion(
  homePage: HomePage,
  checklistPage: ChecklistPage,
  questions: QuestionPage,
  stopAt: PublicQuestion,
  choices: PublicApplicationChoices = {},
) {
  await openPublicApplication(homePage, checklistPage);
  await walkPublicApplication(questions, choices, stopAt);
}
