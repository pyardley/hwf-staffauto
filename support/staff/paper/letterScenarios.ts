import fs from 'fs';
import path from 'path';
import { Locator } from '@playwright/test';
import { ConfirmationPage } from '@pages/staff/paper/ConfirmationPage';
import { ApplicationDetailsPage } from '@pages/staff/paper/ApplicationDetailsPage';
import { BenefitsPage } from '@pages/staff/paper/BenefitsPage';
import { ChildrenPage } from '@pages/staff/paper/ChildrenPage';
import { DeclarationPage } from '@pages/staff/paper/DeclarationPage';
import { FeeStatusPage } from '@pages/staff/paper/FeeStatusPage';
import { HomePage } from '@pages/staff/HomePage';
import { IncomeKindPage } from '@pages/staff/paper/IncomeKindPage';
import { IncomePage } from '@pages/staff/paper/IncomePage';
import { PersonalDetailsPage } from '@pages/staff/paper/PersonalDetailsPage';
import { RepresentativePage } from '@pages/staff/paper/RepresentativePage';
import { SavingsInvestmentsPage } from '@pages/staff/paper/SavingsInvestmentsPage';
import { SummaryPage } from '@pages/staff/paper/SummaryPage';
import { EvidenceCheckPage } from '@pages/staff/EvidenceCheckPage';
import { ApplicationDetailsPage as OnlineApplicationDetailsPage } from '@pages/staff/online/ApplicationDetailsPage';
import { CheckDetailsPage } from '@pages/staff/online/CheckDetailsPage';
import { ConfirmationPage as OnlineConfirmationPage } from '@pages/staff/online/ConfirmationPage';
import { ChecklistPage } from '@pages/public/ChecklistPage';
import { ConfirmationPage as PublicConfirmationPage } from '@pages/public/ConfirmationPage';
import { HomePage as PublicHomePage } from '@pages/public/HomePage';
import { QuestionPage } from '@pages/public/QuestionPage';
import { SummaryPage as PublicSummaryPage } from '@pages/public/SummaryPage';
import { parseCsv, toCsv } from '../../csv';
import { loadLetterTemplates, matchLetterTemplate, matchLetterTemplateByRegex } from '../../letterTemplates';
import { answerPublicApplication, openPublicApplication, referenceFromConfirmation, submitPublicSummary } from '../../public/onlineApplication';
import { completeOnlineApplication } from '../online/completeOnlineApplication';
import { alexTaylor, dateParts, litigationFriend, partPaymentFee, partPaymentIncome, standardFee } from '../../testData';
import { signAsApplicant, submitPersonalDetails } from './steps';

export const scenarioInputPath = path.join('data', 'letter-scenarios.csv');
export const scenarioOutputPath = path.join('results', 'letter-scenarios.csv');

const SAVINGS_OVER_16000 = 'Savings £16,000 or more, not refund';
const SAVINGS_OVER_16000_REFUND = 'Savings £16,000 or more, refund';
const INCOME_NONE_5000 = 'Income, none outcome (e.g. £5,000), not refund';
const INCOME_REFUND_NONE = 'Income, none outcome, refund';
const INCOME_PART_1700 = 'Income, part outcome (e.g. £1,700), not refund';
const INCOME_PART_REFUND = 'Income, part outcome, refund';
const APPLICANT = 'Applicant';
const REPRESENTATIVE = 'Representative';
const PAPER = 'Paper';
const ONLINE = 'Online';

export type LetterScenario = {
  scenarioId: string;
  channel: string;
  overview: string;
  representative: string;
  expectedLetterTemplate: string;
};

export type LetterScenarioResult = LetterScenario & {
  actualLetterTemplate: string;
  regexLetterTemplate: string;
  applicationReference: string;
  status: 'Pass' | 'Fail' | 'Not run';
};

type LetterJourney = {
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
  representativePage: RepresentativePage;
  summaryPage: SummaryPage;
  confirmationPage: ConfirmationPage;
  evidenceCheckPage: EvidenceCheckPage;
  publicHomePage: PublicHomePage;
  checklistPage: ChecklistPage;
  questionPage: QuestionPage;
  publicSummaryPage: PublicSummaryPage;
  publicConfirmationPage: PublicConfirmationPage;
  onlineApplicationDetailsPage: OnlineApplicationDetailsPage;
  onlineCheckDetailsPage: CheckDetailsPage;
  onlineConfirmationPage: OnlineConfirmationPage;
};

export function readLetterScenarios(file = scenarioInputPath): LetterScenario[] {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const [header, ...body] = rows;
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  return body.map((row) => ({
    scenarioId: row[index['Scenario ID']] ?? '',
    channel: row[index.Channel] ?? '',
    overview: row[index.Overview] ?? '',
    representative: row[index.Representative] ?? '',
    expectedLetterTemplate: row[index['Expected letter template']] ?? '',
  }));
}

export function writeLetterScenarioResults(results: LetterScenarioResult[], file = scenarioOutputPath) {
  const header = [
    'Scenario ID',
    'Channel',
    'Overview',
    'Representative',
    'Expected letter template',
    'Actual letter template',
    'Regex letter template',
    'Application reference',
    'Test status',
  ];
  const rows = results.map((result) => [
    result.scenarioId,
    result.channel,
    result.overview,
    result.representative,
    result.expectedLetterTemplate,
    result.actualLetterTemplate,
    result.regexLetterTemplate,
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
    try {
      results.push(await runScenario(scenario, pages));
    } catch (error) {
      results.push(blankResult(scenario, 'Fail'));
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
  return { ...scenario, actualLetterTemplate: '', regexLetterTemplate: '', applicationReference: '', status };
}

async function runScenario(scenario: LetterScenario, pages: LetterJourney): Promise<LetterScenarioResult> {
  const outcome = await completeScenario(scenario, pages);
  if (!outcome) {
    return blankResult(scenario, 'Not run');
  }
  const passed = outcome.actualLetterTemplate === scenario.expectedLetterTemplate && outcome.actualLetterTemplate !== '';
  const result: LetterScenarioResult = {
    ...scenario,
    actualLetterTemplate: outcome.actualLetterTemplate,
    regexLetterTemplate: outcome.regexLetterTemplate,
    applicationReference: outcome.applicationReference,
    status: passed ? 'Pass' : 'Fail',
  };
  return result;
}

async function completeScenario(scenario: LetterScenario, pages: LetterJourney) {
  if (scenario.channel === ONLINE) {
    return completeOnlineScenario(scenario, pages);
  }
  if (scenario.channel !== PAPER) {
    return undefined;
  }
  const knownRepresentative = scenario.representative === APPLICANT || scenario.representative === REPRESENTATIVE;
  if (!knownRepresentative) {
    return undefined;
  }
  if (scenario.overview === SAVINGS_OVER_16000) {
    await reachSavingsOver16000(pages);
  } else if (scenario.overview === SAVINGS_OVER_16000_REFUND) {
    await reachSavingsOver16000Refund(pages);
  } else if (scenario.overview === INCOME_NONE_5000) {
    await reachIncomeOf5000(pages);
  } else if (scenario.overview === INCOME_REFUND_NONE) {
    await reachIncomeRefundNone(pages);
  } else if (scenario.overview === INCOME_PART_1700) {
    await reachIncomePart(pages);
  } else if (scenario.overview === INCOME_PART_REFUND) {
    await reachIncomePartRefund(pages);
  } else {
    return undefined;
  }
  if (scenario.representative === REPRESENTATIVE) {
    await signAsFriend(pages);
  } else {
    await signAsApplicant(pages);
  }
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
  if (scenario.overview === INCOME_PART_1700 || scenario.overview === INCOME_PART_REFUND) {
    await pages.summaryPage.complete();
    await pages.evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
    return readLetter(pages.confirmationPage.reference(), pages.confirmationPage.letter());
  }
  return readConfirmation(pages);
}

async function reachSavingsOver16000(pages: LetterJourney) {
  await submitPersonalDetails(pages, alexTaylor);
  await pages.applicationDetailsPage.fillStandard(standardFee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.choose16000OrMore();
  await pages.savingsInvestmentsPage.next();
  await pages.declarationPage.heading().waitFor({ state: 'visible' });
}

async function reachSavingsOver16000Refund(pages: LetterJourney) {
  const received = dateParts(new Date());
  await pages.homePage.goto();
  await pages.homePage.startPaperApplication();
  await pages.feeStatusPage.fillReceived(received);
  await pages.feeStatusPage.markRefund(received);
  await pages.feeStatusPage.next();
  await pages.personalDetailsPage.enter(alexTaylor);
  await pages.personalDetailsPage.next();
  await pages.applicationDetailsPage.fillStandard(partPaymentFee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.choose16000OrMore();
  await pages.savingsInvestmentsPage.next();
  await pages.declarationPage.heading().waitFor({ state: 'visible' });
}

async function reachIncomeOf5000(pages: LetterJourney) {
  await reachPassedSavings(pages, false);
  await answerIncome(pages, '5000');
}

async function reachIncomePart(pages: LetterJourney) {
  await reachPassedSavings(pages, false, partPaymentFee);
  await answerIncome(pages, partPaymentIncome);
}

async function reachIncomePartRefund(pages: LetterJourney) {
  await reachPassedSavings(pages, true, partPaymentFee);
  await answerIncome(pages, partPaymentIncome);
}

async function reachIncomeRefundNone(pages: LetterJourney) {
  await reachPassedSavings(pages, true);
  // £100 a month is under the income threshold, so the outcome is full and
  // processing continues to HMRC. Covering the fee produces outcome none.
  await answerIncome(pages, '5000');
}

async function answerIncome(pages: LetterJourney, income: string) {
  await pages.childrenPage.chooseNo();
  await pages.childrenPage.next();
  await pages.incomeKindPage.chooseWages();
  await pages.incomeKindPage.next();
  await pages.incomePage.fillLastMonth(income);
  await pages.incomePage.next();
  await pages.declarationPage.heading().waitFor({ state: 'visible' });
}

async function reachPassedSavings(pages: LetterJourney, refund: boolean, fee = standardFee) {
  const received = dateParts(new Date());
  await pages.homePage.goto();
  await pages.homePage.startPaperApplication();
  await pages.feeStatusPage.fillReceived(received);
  if (refund) {
    await pages.feeStatusPage.markRefund(received);
  } else {
    await pages.feeStatusPage.chooseNotRefund();
  }
  await pages.feeStatusPage.next();
  await pages.personalDetailsPage.enter(alexTaylor);
  await pages.personalDetailsPage.next();
  await pages.applicationDetailsPage.fillStandard(fee);
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder4250();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
}

async function signAsFriend(pages: LetterJourney) {
  await pages.declarationPage.chooseFriend();
  await pages.declarationPage.next();
  await pages.representativePage.fillNames(litigationFriend.firstName, litigationFriend.lastName);
  await pages.representativePage.next();
}

async function readConfirmation(pages: LetterJourney) {
  await pages.summaryPage.complete();
  return readLetter(pages.confirmationPage.reference(), pages.confirmationPage.letter());
}

async function completeOnlineScenario(scenario: LetterScenario, pages: LetterJourney) {
  const representative = scenario.representative === REPRESENTATIVE;
  const applicant = scenario.representative === APPLICANT;
  if (!representative && !applicant) {
    return undefined;
  }
  const refund = scenario.overview === INCOME_REFUND_NONE
    || scenario.overview === INCOME_PART_REFUND
    || scenario.overview === SAVINGS_OVER_16000_REFUND;
  const savingsOver16000 = scenario.overview === SAVINGS_OVER_16000
    || scenario.overview === SAVINGS_OVER_16000_REFUND;
  const incomeOf5000 = scenario.overview === INCOME_NONE_5000;
  const incomePart = scenario.overview === INCOME_PART_1700 || scenario.overview === INCOME_PART_REFUND;
  if (!refund && !savingsOver16000 && !incomeOf5000 && !incomePart) {
    return undefined;
  }

  await openPublicApplication(pages.publicHomePage, pages.checklistPage);
  await answerPublicApplication(pages.questionPage, {
    refund,
    representative,
    savings: savingsOver16000 ? 'over-16000' : 'under-4250',
    income: incomePart ? partPaymentIncome : '5000',
  });
  await submitPublicSummary(pages.publicSummaryPage);
  const reference = await referenceFromConfirmation(pages.publicConfirmationPage);
  await completeOnlineApplication(
    pages.homePage,
    pages.onlineApplicationDetailsPage,
    pages.onlineCheckDetailsPage,
    reference,
    refund,
    incomePart || scenario.overview === SAVINGS_OVER_16000_REFUND ? partPaymentFee : '100.00',
  );
  if (incomePart) {
    await pages.evidenceCheckPage.confirmPaperIncome(partPaymentIncome);
  }
  return readLetter(pages.onlineConfirmationPage.reference(), pages.onlineConfirmationPage.letter());
}

async function readLetter(reference: Locator, letter: Locator) {
  await reference.waitFor({ state: 'visible' });
  await letter.waitFor({ state: 'visible' });
  const applicationReference = (await reference.innerText()).trim();
  const letterText = await letter.innerText();
  const templates = loadLetterTemplates();
  return {
    applicationReference,
    letterText,
    actualLetterTemplate: matchLetterTemplate(letterText, templates),
    regexLetterTemplate: matchLetterTemplateByRegex(letterText, templates),
  };
}
