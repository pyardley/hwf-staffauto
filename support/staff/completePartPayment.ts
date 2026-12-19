import { HomePage } from '@pages/staff/HomePage';
import { PartPaymentAccuracyPage } from '@pages/staff/PartPaymentAccuracyPage';
import { PartPaymentConfirmationPage } from '@pages/staff/PartPaymentConfirmationPage';
import { PartPaymentPage } from '@pages/staff/PartPaymentPage';
import { PartPaymentSummaryPage } from '@pages/staff/PartPaymentSummaryPage';

type PartPaymentJourney = {
  homePage: HomePage;
  partPaymentPage: PartPaymentPage;
  partPaymentAccuracyPage: PartPaymentAccuracyPage;
  partPaymentSummaryPage: PartPaymentSummaryPage;
};

async function openPartPaymentCheck(pages: PartPaymentJourney, reference: string) {
  await pages.homePage.goto();
  await pages.homePage.openApplication(reference);
  await pages.partPaymentPage.start();
}

// Opens a waiting_for_part_payment application, starts the check, and answers
// Yes. Stops on the summary, before Complete processing.
export async function reachPartPaymentSummary(pages: PartPaymentJourney, reference: string) {
  await openPartPaymentCheck(pages, reference);
  await pages.partPaymentAccuracyPage.chooseReady();
  await pages.partPaymentAccuracyPage.next();
  await pages.partPaymentSummaryPage.heading().waitFor({ state: 'visible' });
}

// No needs a reason. Stops on the summary, before Complete processing.
export async function reachPartPaymentNotReadySummary(
  pages: PartPaymentJourney,
  reference: string,
  reason: string,
) {
  await openPartPaymentCheck(pages, reference);
  await pages.partPaymentAccuracyPage.chooseNotReady(reason);
  await pages.partPaymentAccuracyPage.next();
  await pages.partPaymentSummaryPage.heading().waitFor({ state: 'visible' });
}

export async function completePartPayment(
  pages: PartPaymentJourney & { partPaymentConfirmationPage: PartPaymentConfirmationPage },
  reference: string,
) {
  await reachPartPaymentSummary(pages, reference);
  await pages.partPaymentSummaryPage.complete();
  await pages.partPaymentConfirmationPage.heading().waitFor({ state: 'visible' });
}

export async function completePartPaymentNotReady(
  pages: PartPaymentJourney & { partPaymentConfirmationPage: PartPaymentConfirmationPage },
  reference: string,
  reason: string,
) {
  await reachPartPaymentNotReadySummary(pages, reference, reason);
  await pages.partPaymentSummaryPage.complete();
  await pages.partPaymentConfirmationPage.heading().waitFor({ state: 'visible' });
}
