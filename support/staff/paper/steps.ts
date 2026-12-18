import { Page } from '@playwright/test';
import { HomePage } from '@pages/staff/HomePage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { alexTaylor, dateParts, PersonalDetailsInput, standardFee } from '../../testData';

export function applicationId(page: Page) {
  const match = page.url().match(/\/applications\/(\d+)/);
  if (!match) {
    throw new Error(`No application id in ${page.url()}`);
  }
  return match[1];
}

type Journey = {
  homePage: HomePage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  incomePage: IncomePage;
};

export async function startPaperApplication(homePage: HomePage) {
  await homePage.goto();
  await homePage.startPaperApplication();
}

export async function submitPersonalDetails(
  homePage: HomePage,
  personalDetailsPage: PersonalDetailsPage,
  details: PersonalDetailsInput,
) {
  await startPaperApplication(homePage);
  await personalDetailsPage.enter(details);
  await personalDetailsPage.next();
}

export async function reachApplicationDetails(pages: Pick<Journey, 'homePage' | 'personalDetailsPage'>) {
  await submitPersonalDetails(pages.homePage, pages.personalDetailsPage, alexTaylor);
}

export async function reachSavings(pages: Pick<Journey, 'homePage' | 'personalDetailsPage' | 'applicationDetailsPage'>, fee = standardFee) {
  await reachApplicationDetails(pages);
  await pages.applicationDetailsPage.fillStandard(fee, dateParts(new Date()));
  await pages.applicationDetailsPage.next();
}

export async function reachBenefits(pages: Pick<Journey, 'homePage' | 'personalDetailsPage' | 'applicationDetailsPage' | 'savingsInvestmentsPage'>) {
  await reachSavings(pages);
  await pages.savingsInvestmentsPage.chooseUnder3000();
  await pages.savingsInvestmentsPage.next();
}

export async function reachIncome(pages: Journey) {
  await reachBenefits(pages);
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
}

export async function reachSummary(pages: Journey) {
  await reachIncome(pages);
  await pages.incomePage.chooseNoChildren();
  await pages.incomePage.fillMonthlyIncome('800');
  await pages.incomePage.next();
}

export async function continueToSummary(pages: Journey) {
  await pages.applicationDetailsPage.fillStandard(standardFee, dateParts(new Date()));
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder3000();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
  await pages.incomePage.chooseNoChildren();
  await pages.incomePage.fillMonthlyIncome('800');
  await pages.incomePage.next();
}
