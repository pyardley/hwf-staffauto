import { Page } from '@playwright/test';
import { HomePage } from '@pages/staff/HomePage';
import { FeeStatusPage } from '@pages/staff/paper/FeeStatusPage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { ChildrenPage } from '@pages/staff/paper/ChildrenPage';
import { IncomeKindPage } from '@pages/staff/paper/IncomeKindPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { BenefitEvidencePage } from '@pages/staff/paper/BenefitEvidencePage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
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
  feeStatusPage: FeeStatusPage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  childrenPage: ChildrenPage;
  incomeKindPage: IncomeKindPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
};

export async function startPaperApplication(homePage: HomePage) {
  await homePage.goto();
  await homePage.startPaperApplication();
}

export async function submitFeeStatus(pages: Pick<Journey, 'homePage' | 'feeStatusPage'>) {
  await startPaperApplication(pages.homePage);
  await pages.feeStatusPage.fillNotRefund(dateParts(new Date()));
  await pages.feeStatusPage.next();
}

export async function submitRefundFeeStatus(pages: Pick<Journey, 'homePage' | 'feeStatusPage'>) {
  const today = dateParts(new Date());
  await startPaperApplication(pages.homePage);
  await pages.feeStatusPage.fillReceived(today);
  await pages.feeStatusPage.markRefund(today);
  await pages.feeStatusPage.next();
}

export async function submitPersonalDetails(
  pages: Pick<Journey, 'homePage' | 'feeStatusPage' | 'personalDetailsPage'>,
  details: PersonalDetailsInput,
) {
  await submitFeeStatus(pages);
  await pages.personalDetailsPage.enter(details);
  await pages.personalDetailsPage.next();
}

export async function reachApplicationDetails(
  pages: Pick<Journey, 'homePage' | 'feeStatusPage' | 'personalDetailsPage'>,
) {
  await submitPersonalDetails(pages, alexTaylor);
}

export async function reachSavings(
  pages: Pick<Journey, 'homePage' | 'feeStatusPage' | 'personalDetailsPage' | 'applicationDetailsPage'>,
  fee = standardFee,
) {
  await reachApplicationDetails(pages);
  await pages.applicationDetailsPage.fillStandard(fee);
  await pages.applicationDetailsPage.next();
}

export async function reachBenefits(
  pages: Pick<
    Journey,
    'homePage' | 'feeStatusPage' | 'personalDetailsPage' | 'applicationDetailsPage' | 'savingsInvestmentsPage'
  >,
) {
  await reachSavings(pages);
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
}

export async function reachChildren(
  pages: Pick<
    Journey,
    | 'homePage'
    | 'feeStatusPage'
    | 'personalDetailsPage'
    | 'applicationDetailsPage'
    | 'savingsInvestmentsPage'
    | 'benefitsPage'
  >,
) {
  await reachBenefits(pages);
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
}

export async function reachIncomeKind(pages: Journey) {
  await reachChildren(pages);
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
}

export async function reachIncome(pages: Journey) {
  await reachIncomeKind(pages);
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
}

export async function reachDeclaration(pages: Journey, income = '800') {
  await reachIncome(pages);
  await pages.incomePage.fillLastMonth(income);
  await pages.incomePage.next();
}

export async function signAsApplicant(pages: Pick<Journey, 'declarationPage'>) {
  await pages.declarationPage.chooseApplicant();
  await pages.declarationPage.next();
}

export async function reachSummary(pages: Journey) {
  await reachDeclaration(pages);
  await signAsApplicant(pages);
}

export async function reachRefundSummary(pages: Journey) {
  await submitRefundFeeStatus(pages);
  await pages.personalDetailsPage.enter(alexTaylor);
  await pages.personalDetailsPage.next();
  await pages.applicationDetailsPage.fillStandard(standardFee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
  await pages.incomePage.fillLastMonth('800');
  await pages.incomePage.next();
  await signAsApplicant(pages);
}

export async function answerPaperEvidenceIfAsked(
  page: Page,
  benefitEvidencePage: BenefitEvidencePage,
  evidence: 'Yes' | 'No',
) {
  if (!page.url().includes('/benefit_override/')) {
    return;
  }
  if (evidence === 'No') {
    await benefitEvidencePage.chooseNo();
  } else {
    await benefitEvidencePage.chooseYes();
  }
  await benefitEvidencePage.next();
}

export function paperEvidenceBlocked(page: Page) {
  return new URL(page.url()).pathname === '/';
}

export async function continueToSummary(pages: Journey) {
  await pages.applicationDetailsPage.fillStandard(standardFee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
  await pages.incomePage.fillLastMonth('800');
  await pages.incomePage.next();
  await signAsApplicant(pages);
}
