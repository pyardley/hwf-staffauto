import fs from 'fs';
import path from 'path';
import { Locator } from '@playwright/test';
import { ConfirmationPage } from '@pages/staff/paper/ConfirmationPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { BenefitEvidencePage } from '@pages/staff/paper/BenefitEvidencePage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { ChildrenPage } from '@pages/staff/paper/ChildrenPage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { FeeApprovalPage } from '@pages/staff/paper/FeeApprovalPage';
import { FeeStatusPage } from '@pages/staff/paper/FeeStatusPage';
import { HomePage } from '@pages/staff/HomePage';
import { IncomeKindPage } from '@pages/staff/paper/IncomeKindPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { PartnerDetailsPage } from '@pages/staff/paper/PartnerDetailsPage';
import { PartnerIncomeKindPage } from '@pages/staff/paper/PartnerIncomeKindPage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { RepresentativePage } from '@pages/staff/paper/RepresentativePage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';
import { EvidenceCheckPage } from '@pages/staff/EvidenceCheckPage';
import { PartPaymentAccuracyPage } from '@pages/staff/PartPaymentAccuracyPage';
import { PartPaymentConfirmationPage } from '@pages/staff/PartPaymentConfirmationPage';
import { PartPaymentPage } from '@pages/staff/PartPaymentPage';
import { PartPaymentSummaryPage } from '@pages/staff/PartPaymentSummaryPage';
import { ApplicationDetailsPage as OnlineApplicationDetailsPage } from '@pages/staff/online/ApplicationDetailsPage';
import { BenefitEvidencePage as OnlineBenefitEvidencePage } from '@pages/staff/online/BenefitEvidencePage';
import { CheckDetailsPage } from '@pages/staff/online/CheckDetailsPage';
import { ConfirmationPage as OnlineConfirmationPage } from '@pages/staff/online/ConfirmationPage';
import { FeeApprovalPage as OnlineFeeApprovalPage } from '@pages/staff/online/FeeApprovalPage';
import { ChecklistPage } from '@pages/public/ChecklistPage';
import { ConfirmationPage as PublicConfirmationPage } from '@pages/public/ConfirmationPage';
import { HomePage as PublicHomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage as PublicSummaryPage } from '@pages/public/SummaryPage';
import { parseCsv, toCsv } from '../../csv';
import { loadLetterTemplates, matchLetterTemplate } from '../../letterTemplates';
import { answerPublicApplication, openPublicApplication, referenceFromConfirmation, submitPublicSummary } from '../../public/onlineApplication';
import { completeOnlineApplication } from '../online/completeOnlineApplication';
import { completePartPayment, completePartPaymentNotReady } from '../completePartPayment';
import {
  alexTaylor,
  dateParts,
  dwpBenefitNoNi,
  dwpBenefitYesNi,
  feeManager,
  litigationFriend,
  monthsAgo,
  samPartner,
} from '../../testData';

export const scenarioInputPath = path.join('data', 'letter-scenarios.csv');
export const scenarioOutputPath = path.join('results', 'letter-scenarios.csv');

const APPLICANT = 'Applicant';
const REPRESENTATIVE = 'Representative';
const LEGAL_REPRESENTATIVE = 'Legal representative';
const PAPER = 'Paper';
const ONLINE = 'Online';

export type SavingsChoice = 'under-4250' | 'between' | 'over-16000';
export type IncomePeriod = 'last-month' | 'average';
export type YesNo = 'Yes' | 'No';

export type LetterScenario = {
  scenarioId: string;
  channel: string;
  overview: string;
  representative: string;
  refund: YesNo;
  fee: string;
  married: YesNo;
  savings: SavingsChoice;
  savingsAmount: string;
  over66: YesNo;
  benefits: YesNo;
  benefitEvidence: YesNo | '';
  children: string;
  incomeKinds: string;
  partnerIncomeKinds: string;
  income: string;
  incomePeriod: IncomePeriod;
  evidenceIncome: string;
  evidenceResult: YesNo | '';
  discretion: YesNo | '';
  feePaidMonthsAgo: string;
  partPayment: YesNo | '';
  partPaymentReason: string;
  expectedLetterTemplate: string;
};

export type LetterScenarioResult = LetterScenario & {
  actualLetterTemplate: string;
  applicationReference: string;
  status: 'Pass' | 'Fail' | 'Not run';
};

export type LetterJourney = {
  homePage: HomePage;
  feeStatusPage: FeeStatusPage;
  personalDetailsPage: PersonalDetailsPage;
  partnerDetailsPage: PartnerDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  feeApprovalPage: FeeApprovalPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  benefitEvidencePage: BenefitEvidencePage;
  childrenPage: ChildrenPage;
  incomeKindPage: IncomeKindPage;
  partnerIncomeKindPage: PartnerIncomeKindPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  representativePage: RepresentativePage;
  summaryPage: SummaryPage;
  confirmationPage: ConfirmationPage;
  evidenceCheckPage: EvidenceCheckPage;
  partPaymentPage: PartPaymentPage;
  partPaymentAccuracyPage: PartPaymentAccuracyPage;
  partPaymentSummaryPage: PartPaymentSummaryPage;
  partPaymentConfirmationPage: PartPaymentConfirmationPage;
  publicHomePage: PublicHomePage;
  checklistPage: ChecklistPage;
  questionPage: QuestionPage;
  publicSummaryPage: PublicSummaryPage;
  publicConfirmationPage: PublicConfirmationPage;
  onlineApplicationDetailsPage: OnlineApplicationDetailsPage;
  onlineFeeApprovalPage: OnlineFeeApprovalPage;
  onlineBenefitEvidencePage: OnlineBenefitEvidencePage;
  onlineCheckDetailsPage: CheckDetailsPage;
  onlineConfirmationPage: OnlineConfirmationPage;
};

const FLOW_HEADER = [
  'Scenario ID',
  'Channel',
  'Overview',
  'Representative',
  'Refund',
  'Fee',
  'Married',
  'Savings',
  'Savings amount',
  'Over 66',
  'Benefits',
  'Benefit evidence',
  'Children',
  'Income kinds',
  'Partner income kinds',
  'Income',
  'Income period',
  'Evidence income',
  'Evidence result',
  'Discretion',
  'Fee paid months ago',
  'Part payment',
  'Part payment reason',
  'Expected letter template',
];

export function readLetterScenarios(file = scenarioInputPath): LetterScenario[] {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const [header, ...body] = rows;
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  return body.map((row) => scenarioFromRow(row, index));
}

function cell(row: string[], index: Record<string, number>, name: string) {
  const position = index[name];
  return position === undefined ? '' : (row[position] ?? '').trim();
}

function scenarioFromRow(row: string[], index: Record<string, number>): LetterScenario {
  const overview = cell(row, index, 'Overview');
  const inferred = inferFlow(overview);
  return {
    scenarioId: cell(row, index, 'Scenario ID'),
    channel: cell(row, index, 'Channel'),
    overview,
    representative: cell(row, index, 'Representative'),
    refund: yesNo(cell(row, index, 'Refund') || inferred.refund),
    fee: cell(row, index, 'Fee') || inferred.fee,
    married: yesNo(cell(row, index, 'Married') || 'No'),
    savings: savingsChoice(cell(row, index, 'Savings') || inferred.savings),
    savingsAmount: cell(row, index, 'Savings amount'),
    over66: yesNo(cell(row, index, 'Over 66') || 'No'),
    benefits: yesNo(cell(row, index, 'Benefits') || 'No'),
    benefitEvidence: optionalYesNo(cell(row, index, 'Benefit evidence')),
    children: cell(row, index, 'Children') || '0',
    incomeKinds: cell(row, index, 'Income kinds') || 'wage',
    partnerIncomeKinds: cell(row, index, 'Partner income kinds') || 'wage',
    income: cell(row, index, 'Income') || inferred.income,
    incomePeriod: incomePeriod(cell(row, index, 'Income period') || 'last-month'),
    evidenceIncome: cell(row, index, 'Evidence income') || inferred.evidenceIncome,
    evidenceResult: optionalYesNo(cell(row, index, 'Evidence result')),
    discretion: optionalYesNo(cell(row, index, 'Discretion')),
    feePaidMonthsAgo: cell(row, index, 'Fee paid months ago') || '0',
    partPayment: optionalYesNo(cell(row, index, 'Part payment')),
    partPaymentReason: cell(row, index, 'Part payment reason'),
    expectedLetterTemplate: cell(row, index, 'Expected letter template'),
  };
}

function inferFlow(overview: string) {
  const refund = /refund/i.test(overview) ? 'Yes' : 'No';
  const savings = /savings/i.test(overview) ? 'over-16000' : 'under-4250';
  const part = /part outcome/i.test(overview);
  const savingsRefund = savings === 'over-16000' && refund === 'Yes';
  return {
    refund,
    fee: part || savingsRefund ? '628.00' : '100.00',
    savings,
    income: part ? '1700' : '5000',
    evidenceIncome: part ? '1700' : '',
  };
}

function yesNo(value: string): YesNo {
  if (value === 'Yes' || value === 'No') {
    return value;
  }
  throw new Error(`Expected Yes or No, got "${value}"`);
}

function optionalYesNo(value: string): YesNo | '' {
  if (value === '') {
    return '';
  }
  return yesNo(value);
}

function savingsChoice(value: string): SavingsChoice {
  if (value === 'under-4250' || value === 'between' || value === 'over-16000') {
    return value;
  }
  throw new Error(`Unknown savings choice "${value}"`);
}

function incomePeriod(value: string): IncomePeriod {
  if (value === 'last-month' || value === 'average') {
    return value;
  }
  throw new Error(`Unknown income period "${value}"`);
}

function kinds(value: string) {
  return value.split(',').map((kind) => kind.trim()).filter(Boolean);
}

function benefitsNiNumber(scenario: LetterScenario) {
  if (scenario.benefits !== 'Yes') {
    return alexTaylor.niNumber;
  }
  return scenario.benefitEvidence === 'No' ? dwpBenefitNoNi : dwpBenefitYesNi;
}

export function failedBenefitLettersBlocked(scenario: LetterScenario) {
  return scenario.scenarioId.startsWith('BEN-NO');
}

export function recordLetterScenarioResult(result: LetterScenarioResult, file = scenarioOutputPath) {
  const scenarios = readLetterScenarios();
  const previous = readLetterScenarioResults(file);
  const byId = new Map(previous.map((row) => [row.scenarioId, row]));
  byId.set(result.scenarioId, result);
  writeLetterScenarioResults(
    scenarios.map((scenario) => byId.get(scenario.scenarioId) ?? blankResult(scenario, 'Not run')),
    file,
  );
}

function readLetterScenarioResults(file: string): LetterScenarioResult[] {
  if (!fs.existsSync(file)) {
    return [];
  }
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const [header, ...body] = rows;
  if (!header) {
    return [];
  }
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  return body.map((row) => ({
    ...scenarioFromRow(row, index),
    actualLetterTemplate: cell(row, index, 'Actual letter template'),
    applicationReference: cell(row, index, 'Application reference'),
    status: resultStatus(cell(row, index, 'Test status')),
  }));
}

function resultStatus(value: string): LetterScenarioResult['status'] {
  if (value === 'Pass' || value === 'Fail' || value === 'Not run') {
    return value;
  }
  return 'Not run';
}

export function writeLetterScenarioResults(results: LetterScenarioResult[], file = scenarioOutputPath) {
  const header = [
    ...FLOW_HEADER,
    'Actual letter template',
    'Application reference',
    'Test status',
  ];
  const rows = results.map((result) => [
    result.scenarioId,
    result.channel,
    result.overview,
    result.representative,
    result.refund,
    result.fee,
    result.married,
    result.savings,
    result.savingsAmount,
    result.over66,
    result.benefits,
    result.benefitEvidence,
    result.children,
    result.incomeKinds,
    result.partnerIncomeKinds,
    result.income,
    result.incomePeriod,
    result.evidenceIncome,
    result.evidenceResult,
    result.discretion,
    result.feePaidMonthsAgo,
    result.partPayment,
    result.partPaymentReason,
    result.expectedLetterTemplate,
    result.actualLetterTemplate,
    result.applicationReference,
    result.status,
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, toCsv([header, ...rows]), 'utf8');
}

export async function runLetterScenarios(pages: LetterJourney): Promise<LetterScenarioResult[]> {
  const scenarios = readLetterScenarios();
  const results: LetterScenarioResult[] = [];
  const crashes: string[] = [];
  for (const scenario of scenarios) {
    if (failedBenefitLettersBlocked(scenario)) {
      const skipped = blankResult(scenario, 'Not run');
      results.push(skipped);
      recordLetterScenarioResult(skipped);
      continue;
    }
    try {
      const result = await runScenario(scenario, pages);
      results.push(result);
      recordLetterScenarioResult(result);
    } catch (error) {
      const failed = blankResult(scenario, 'Fail');
      results.push(failed);
      recordLetterScenarioResult(failed);
      const message = error instanceof Error ? error.message : String(error);
      crashes.push(`${scenario.scenarioId}: ${message}`);
    }
  }
  writeLetterScenarioResults(results);
  if (crashes.length > 0) {
    throw new Error(crashes.join('\n'));
  }
  return results;
}

function blankResult(scenario: LetterScenario, status: 'Fail' | 'Not run'): LetterScenarioResult {
  return { ...scenario, actualLetterTemplate: '', applicationReference: '', status };
}

export async function runScenario(scenario: LetterScenario, pages: LetterJourney): Promise<LetterScenarioResult> {
  const outcome = await completeScenario(scenario, pages);
  if (!outcome) {
    return blankResult(scenario, 'Not run');
  }
  const passed = outcome.actualLetterTemplate === scenario.expectedLetterTemplate && outcome.actualLetterTemplate !== '';
  return {
    ...scenario,
    actualLetterTemplate: outcome.actualLetterTemplate,
    applicationReference: outcome.applicationReference,
    status: passed ? 'Pass' : 'Fail',
  };
}

function knownRepresentative(value: string) {
  return value === APPLICANT || value === REPRESENTATIVE || value === LEGAL_REPRESENTATIVE;
}

async function completeScenario(scenario: LetterScenario, pages: LetterJourney) {
  if (!knownRepresentative(scenario.representative)) {
    return undefined;
  }
  if (scenario.channel === ONLINE) {
    return completeOnlineScenario(scenario, pages);
  }
  if (scenario.channel !== PAPER) {
    return undefined;
  }
  await completePaperJourney(scenario, pages);
  return finishPaperLetter(scenario, pages);
}

async function completePaperJourney(scenario: LetterScenario, pages: LetterJourney) {
  const received = dateParts(new Date());
  const feePaid = dateParts(monthsAgo(Number(scenario.feePaidMonthsAgo) || 0));
  await pages.homePage.goto();
  await pages.homePage.startPaperApplication();
  await pages.feeStatusPage.fillReceived(received);
  if (scenario.refund === 'Yes') {
    await pages.feeStatusPage.markRefund(feePaid);
    if (await pages.feeStatusPage.discretionVisible()) {
      if (scenario.discretion === 'Yes') {
        await pages.feeStatusPage.chooseDiscretionYes(
          feeManager.fullName,
          'The delay was outside the applicant\'s control',
        );
      } else {
        await pages.feeStatusPage.chooseDiscretionNo();
      }
    }
  } else {
    await pages.feeStatusPage.chooseNotRefund();
  }
  await pages.feeStatusPage.next();

  const applicant = {
    ...alexTaylor,
    married: scenario.married === 'Yes',
    niNumber: benefitsNiNumber(scenario),
  };
  await pages.personalDetailsPage.enter(applicant);
  await pages.personalDetailsPage.next();
  if (pages.personalDetailsPage.page.url().includes('/partner_informations')) {
    await pages.partnerDetailsPage.enter(samPartner);
    await pages.partnerDetailsPage.next();
  }

  await pages.applicationDetailsPage.fillStandard(scenario.fee);
  await pages.applicationDetailsPage.next();
  if (pages.applicationDetailsPage.page.url().includes('/approve')) {
    await pages.feeApprovalPage.fillManager(feeManager.firstName, feeManager.lastName);
    await pages.feeApprovalPage.next();
  }

  if (scenario.savings === 'under-4250') {
    await pages.savingsInvestmentsPage.chooseUnder4250();
  } else if (scenario.savings === 'between') {
    await pages.savingsInvestmentsPage.chooseBetween(scenario.savingsAmount || '5000', scenario.over66 === 'Yes');
  } else {
    await pages.savingsInvestmentsPage.choose16000OrMore();
  }
  await pages.savingsInvestmentsPage.next();

  if (scenario.savings === 'over-16000') {
    await pages.declarationPage.heading().waitFor({ state: 'visible' });
    await signDeclaration(scenario, pages);
    return;
  }

  if (scenario.benefits === 'Yes') {
    await pages.benefitsPage.chooseYes();
  } else {
    await pages.benefitsPage.chooseNo();
  }
  await pages.benefitsPage.next();
  if (pages.benefitsPage.page.url().includes('/benefit_override/')) {
    if (scenario.benefitEvidence === 'No') {
      await pages.benefitEvidencePage.chooseNo();
    } else {
      await pages.benefitEvidencePage.chooseYes();
    }
    await pages.benefitEvidencePage.next();
    if (new URL(pages.benefitEvidencePage.page.url()).pathname === '/') {
      throw new Error('Paper evidence No cannot be processed while the benefits check requires evidence');
    }
    await pages.declarationPage.heading().waitFor({ state: 'visible' });
    await signDeclaration(scenario, pages);
    return;
  }
  if (pages.benefitsPage.page.url().includes('/declaration')) {
    await signDeclaration(scenario, pages);
    return;
  }

  const children = Number(scenario.children) || 0;
  if (children > 0) {
    await pages.childrenPage.fillAgeBands(String(children), '0');
  } else {
    await pages.childrenPage.chooseNo();
  }
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseKinds(kinds(scenario.incomeKinds));
  await pages.incomeKindPage.next();
  if (pages.incomeKindPage.page.url().includes('/income_kind_partners')) {
    await pages.partnerIncomeKindPage.chooseKinds(kinds(scenario.partnerIncomeKinds));
    await pages.partnerIncomeKindPage.next();
  }
  await pages.incomePage.fillIncome(scenario.income, scenario.incomePeriod);
  await pages.incomePage.next();
  await pages.declarationPage.heading().waitFor({ state: 'visible' });
  await signDeclaration(scenario, pages);
}

async function signDeclaration(scenario: LetterScenario, pages: LetterJourney) {
  if (scenario.representative === APPLICANT) {
    await pages.declarationPage.chooseApplicant();
    await pages.declarationPage.next();
    return;
  }
  if (scenario.representative === LEGAL_REPRESENTATIVE) {
    await pages.declarationPage.chooseLegalRepresentative();
  } else {
    await pages.declarationPage.chooseFriend();
  }
  await pages.declarationPage.next();
  await pages.representativePage.fillNames(litigationFriend.firstName, litigationFriend.lastName);
  if (scenario.representative === LEGAL_REPRESENTATIVE) {
    await pages.representativePage.fillOrganisation('Hale and Co');
  }
  await pages.representativePage.next();
}

async function finishPaperLetter(scenario: LetterScenario, pages: LetterJourney) {
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
  await pages.summaryPage.complete();
  if (scenario.evidenceIncome) {
    if (scenario.evidenceResult === 'No') {
      await pages.evidenceCheckPage.returnIncorrectEvidence();
      return readLetterFromPage(pages.evidenceCheckPage.returnLetter());
    }
    await pages.evidenceCheckPage.confirmPaperIncome(scenario.evidenceIncome);
  }
  const letter = await readLetter(pages.confirmationPage.reference(), pages.confirmationPage.letter());
  if (!scenario.partPayment) {
    return letter;
  }
  const partPages = {
    homePage: pages.homePage,
    partPaymentPage: pages.partPaymentPage,
    partPaymentAccuracyPage: pages.partPaymentAccuracyPage,
    partPaymentSummaryPage: pages.partPaymentSummaryPage,
    partPaymentConfirmationPage: pages.partPaymentConfirmationPage,
  };
  if (scenario.partPayment === 'Yes') {
    await completePartPayment(partPages, letter.applicationReference);
    return letter;
  }
  await completePartPaymentNotReady(
    partPages,
    letter.applicationReference,
    scenario.partPaymentReason || 'Cheque is for the wrong amount',
  );
  const failed = await readLetterFromPage(pages.partPaymentConfirmationPage.letter());
  return { ...failed, applicationReference: letter.applicationReference };
}

async function completeOnlineScenario(scenario: LetterScenario, pages: LetterJourney) {
  await openPublicApplication(pages.publicHomePage, pages.checklistPage);
  await answerPublicApplication(pages.questionPage, {
    refund: scenario.refund === 'Yes',
    representative: scenario.representative === REPRESENTATIVE,
    legalRepresentative: scenario.representative === LEGAL_REPRESENTATIVE,
    married: scenario.married === 'Yes',
    savings: scenario.savings,
    savingsAmount: scenario.savingsAmount,
    over66: scenario.over66 === 'Yes',
    benefits: scenario.benefits === 'Yes',
    niNumber: benefitsNiNumber(scenario),
    children: Number(scenario.children) || 0,
    incomeKinds: kinds(scenario.incomeKinds),
    partnerIncomeKinds: kinds(scenario.partnerIncomeKinds),
    income: scenario.income,
    incomePeriod: scenario.incomePeriod,
  });
  await submitPublicSummary(pages.publicSummaryPage);
  const reference = await referenceFromConfirmation(pages.publicConfirmationPage);
  await completeOnlineApplication(
    pages.homePage,
    pages.onlineApplicationDetailsPage,
    pages.onlineCheckDetailsPage,
    reference,
    scenario.refund === 'Yes',
    scenario.fee,
    {
      refund: scenario.refund === 'Yes',
      fee: scenario.fee,
      feePaidMonthsAgo: Number(scenario.feePaidMonthsAgo) || 0,
      discretion: scenario.discretion,
      benefitEvidence: scenario.benefitEvidence,
      feeApprovalPage: pages.onlineFeeApprovalPage,
      benefitEvidencePage: pages.onlineBenefitEvidencePage,
    },
  );
  if (scenario.evidenceIncome) {
    if (scenario.evidenceResult === 'No') {
      await pages.evidenceCheckPage.returnIncorrectEvidence();
      return readLetterFromPage(pages.evidenceCheckPage.returnLetter());
    }
    await pages.evidenceCheckPage.confirmPaperIncome(scenario.evidenceIncome);
  }
  const letter = await readLetter(pages.onlineConfirmationPage.reference(), pages.onlineConfirmationPage.letter());
  if (!scenario.partPayment) {
    return letter;
  }
  const partPages = {
    homePage: pages.homePage,
    partPaymentPage: pages.partPaymentPage,
    partPaymentAccuracyPage: pages.partPaymentAccuracyPage,
    partPaymentSummaryPage: pages.partPaymentSummaryPage,
    partPaymentConfirmationPage: pages.partPaymentConfirmationPage,
  };
  if (scenario.partPayment === 'Yes') {
    await completePartPayment(partPages, letter.applicationReference);
    return letter;
  }
  await completePartPaymentNotReady(
    partPages,
    letter.applicationReference,
    scenario.partPaymentReason || 'Cheque is for the wrong amount',
  );
  const failed = await readLetterFromPage(pages.partPaymentConfirmationPage.letter());
  return { ...failed, applicationReference: letter.applicationReference };
}

async function readLetter(reference: Locator, letter: Locator) {
  await reference.waitFor({ state: 'visible' });
  const applicationReference = (await reference.innerText()).trim();
  const matched = await readLetterFromPage(letter);
  return { ...matched, applicationReference };
}

async function readLetterFromPage(letter: Locator) {
  await letter.waitFor({ state: 'visible' });
  const letterText = await letter.innerText();
  const templates = loadLetterTemplates();
  const reference = letterText.toUpperCase().match(/PA\d{2}-\d+|HWF(?:-[A-Z0-9]{3})+/)?.[0] ?? '';
  return {
    applicationReference: reference,
    letterText,
    actualLetterTemplate: matchLetterTemplate(letterText, templates),
  };
}
