import { Page } from '@playwright/test';
import { ConfirmationPage } from '@pages/staff/paper/ConfirmationPage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { EvidenceCheckPage } from '@pages/staff/EvidenceCheckPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';
import { reachDeclaration, reachSummary, signAsApplicant } from './steps';

type PaperJourney = Parameters<typeof reachDeclaration>[0];

export async function completeIncomeReject(
  pages: PaperJourney & { summaryPage: SummaryPage; confirmationPage: ConfirmationPage },
) {
  await reachDeclaration(pages, '5000');
  await signAsApplicant(pages);
  await pages.summaryPage.complete();
  return (await pages.confirmationPage.reference().innerText()).trim();
}

export async function reachWaitingEvidence(
  page: Page,
  pages: PaperJourney & { summaryPage: SummaryPage; evidenceCheckPage: EvidenceCheckPage },
) {
  await reachSummary(pages);
  await pages.summaryPage.complete();
  await pages.evidenceCheckPage.openWaitingEvidence();
  const heading = await page.getByRole('heading', { level: 1 }).innerText();
  const reference = heading.split(' - ')[0]?.trim();
  if (!reference) {
    throw new Error(`No waiting-for-evidence reference in ${heading}`);
  }
  return reference;
}
