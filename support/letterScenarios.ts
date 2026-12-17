import fs from 'fs';
import path from 'path';
import { ConfirmationPage } from '@pages/ConfirmationPage';
import { ApplicationDetailsPage } from '@pages/ApplicationDetailsPage';
import { BenefitsPage } from '@pages/BenefitsPage';
import { DeclarationPage } from '@pages/DeclarationPage';
import { HomePage } from '@pages/HomePage';
import { IncomePage } from '@pages/IncomePage';
import { PersonalDetailsPage } from '@pages/PersonalDetailsPage';
import { RepresentativePage } from '@pages/RepresentativePage';
import { SavingsInvestmentsPage } from '@pages/SavingsInvestmentsPage';
import { SummaryPage } from '@pages/SummaryPage';
import { parseCsv, toCsv } from './csv';
import { loadLetterTemplates, matchLetterTemplate, matchLetterTemplateByRegex } from './letterTemplates';
import { alexTaylor, dateParts, patOlder, standardFee } from './testData';
import { applicationId, submitPersonalDetails } from './steps';

export const scenarioInputPath = path.join('data', 'letter-scenarios.csv');
export const scenarioOutputPath = path.join('results', 'letter-scenarios.csv');

const SAVINGS_OVER_16000 = 'Savings £16,000 or more, not refund';
const INCOME_NONE_5000 = 'Income, none outcome (e.g. £5,000), not refund';
const INCOME_REFUND_NONE = 'Income, none outcome, refund';
const APPLICANT = 'Applicant';
const REPRESENTATIVE = 'Representative';

export type LetterScenario = {
  scenarioId: string;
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
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
  benefitsPage: BenefitsPage;
  incomePage: IncomePage;
  declarationPage: DeclarationPage;
  representativePage: RepresentativePage;
  summaryPage: SummaryPage;
  confirmationPage: ConfirmationPage;
};

export function readLetterScenarios(file = scenarioInputPath): LetterScenario[] {
  const rows = parseCsv(fs.readFileSync(file, 'utf8'));
  const [header, ...body] = rows;
  const index = Object.fromEntries(header.map((name, position) => [name, position]));
  return body.map((row) => ({
    scenarioId: row[index['Scenario ID']] ?? '',
    overview: row[index.Overview] ?? '',
    representative: row[index.Representative] ?? '',
    expectedLetterTemplate: row[index['Expected letter template']] ?? '',
  }));
}

export function writeLetterScenarioResults(results: LetterScenarioResult[], file = scenarioOutputPath) {
  const header = [
    'Scenario ID',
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
  let failure: unknown;
  for (const scenario of scenarios) {
    if (failure) {
      results.push(blankResult(scenario, 'Not run'));
      continue;
    }
    try {
      results.push(await runScenario(scenario, pages));
    } catch (error) {
      const recorded = error instanceof ScenarioFailure ? error.result : blankResult(scenario, 'Fail');
      results.push(recorded);
      failure = error;
    }
  }
  writeLetterScenarioResults(results);
  if (failure) {
    throw failure;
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
  if (!passed) {
    const detail = outcome.actualLetterTemplate
      ? `${scenario.scenarioId} matched ${outcome.actualLetterTemplate}`
      : `${scenario.scenarioId} matched no template.\n${outcome.letterText}`;
    throw new ScenarioFailure(detail, result);
  }
  return result;
}

class ScenarioFailure extends Error {
  constructor(
    message: string,
    readonly result: LetterScenarioResult,
  ) {
    super(message);
    this.name = 'ScenarioFailure';
  }
}

async function completeScenario(scenario: LetterScenario, pages: LetterJourney) {
  const knownRepresentative = scenario.representative === APPLICANT || scenario.representative === REPRESENTATIVE;
  if (!knownRepresentative) {
    return undefined;
  }
  if (scenario.overview === SAVINGS_OVER_16000) {
    await reachSavingsOver16000(pages);
  } else if (scenario.overview === INCOME_NONE_5000) {
    await reachIncomeOf5000(pages);
  } else if (scenario.overview === INCOME_REFUND_NONE) {
    await reachIncomeRefundNone(pages);
  } else {
    return undefined;
  }
  if (scenario.representative === REPRESENTATIVE) {
    await signAsFriend(pages);
  }
  return readConfirmation(pages);
}

async function reachSavingsOver16000(pages: LetterJourney) {
  await submitPersonalDetails(pages.homePage, pages.personalDetailsPage, patOlder);
  await pages.applicationDetailsPage.fillStandard(standardFee, dateParts(new Date()));
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.choose16000OrMore();
  await pages.savingsInvestmentsPage.next();
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
}

async function reachIncomeOf5000(pages: LetterJourney) {
  await reachPassedSavings(pages, false);
  await pages.incomePage.chooseNoChildren();
  await pages.incomePage.fillMonthlyIncome('5000');
  await pages.incomePage.next();
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
}

async function reachIncomeRefundNone(pages: LetterJourney) {
  await reachPassedSavings(pages, true);
  await pages.incomePage.chooseNoChildren();
  // £100 a month is under the income threshold, so the outcome is full and
  // processing continues to HMRC. Covering the fee produces outcome none.
  await pages.incomePage.fillMonthlyIncome('5000');
  await pages.incomePage.next();
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
}

async function reachPassedSavings(pages: LetterJourney, refund: boolean) {
  const received = dateParts(new Date());
  await submitPersonalDetails(pages.homePage, pages.personalDetailsPage, alexTaylor);
  await pages.applicationDetailsPage.fillStandard(standardFee, received);
  if (refund) {
    await pages.applicationDetailsPage.markRefund(received);
  }
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.chooseUnder3000();
  await pages.savingsInvestmentsPage.next();
  await pages.benefitsPage.chooseNo();
  await pages.benefitsPage.next();
}

async function signAsFriend(pages: LetterJourney) {
  await pages.declarationPage.open(applicationId(pages.summaryPage.page));
  await pages.declarationPage.chooseFriend();
  await pages.declarationPage.next();
  await pages.representativePage.fillNames('Robin', 'Friend');
  await pages.representativePage.next();
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
}

async function readConfirmation(pages: LetterJourney) {
  await pages.summaryPage.complete();
  await pages.confirmationPage.reference().waitFor({ state: 'visible' });
  await pages.confirmationPage.letter().waitFor({ state: 'visible' });
  const applicationReference = (await pages.confirmationPage.reference().innerText()).trim();
  const letterText = await pages.confirmationPage.letter().innerText();
  const templates = loadLetterTemplates();
  return {
    applicationReference,
    letterText,
    actualLetterTemplate: matchLetterTemplate(letterText, templates),
    regexLetterTemplate: matchLetterTemplateByRegex(letterText, templates),
  };
}
