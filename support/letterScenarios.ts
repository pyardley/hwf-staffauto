import fs from 'fs';
import path from 'path';
import { ConfirmationPage } from '@pages/ConfirmationPage';
import { ApplicationDetailsPage } from '@pages/ApplicationDetailsPage';
import { HomePage } from '@pages/HomePage';
import { PersonalDetailsPage } from '@pages/PersonalDetailsPage';
import { SavingsInvestmentsPage } from '@pages/SavingsInvestmentsPage';
import { SummaryPage } from '@pages/SummaryPage';
import { parseCsv, toCsv } from './csv';
import { matchLetterTemplate } from './letterTemplates';
import { dateParts, patOlder, standardFee } from './testData';
import { submitPersonalDetails } from './steps';

export const scenarioInputPath = path.join('data', 'letter-scenarios.csv');
export const scenarioOutputPath = path.join('results', 'letter-scenarios.csv');

const SAVINGS_OVER_16000 = 'Savings £16,000 or more, not refund';

export type LetterScenario = {
  scenarioId: string;
  overview: string;
  representative: string;
  expectedLetterTemplate: string;
};

export type LetterScenarioResult = LetterScenario & {
  actualLetterTemplate: string;
  applicationReference: string;
  status: 'Pass' | 'Fail' | 'Not run';
};

type SavingsJourney = {
  homePage: HomePage;
  personalDetailsPage: PersonalDetailsPage;
  applicationDetailsPage: ApplicationDetailsPage;
  savingsInvestmentsPage: SavingsInvestmentsPage;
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
    'Application reference',
    'Test status',
  ];
  const rows = results.map((result) => [
    result.scenarioId,
    result.overview,
    result.representative,
    result.expectedLetterTemplate,
    result.actualLetterTemplate,
    result.applicationReference,
    result.status,
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, toCsv([header, ...rows]), 'utf8');
}

export async function runLetterScenarios(pages: SavingsJourney): Promise<LetterScenarioResult[]> {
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
  return { ...scenario, actualLetterTemplate: '', applicationReference: '', status };
}

async function runScenario(scenario: LetterScenario, pages: SavingsJourney): Promise<LetterScenarioResult> {
  const runnable = scenario.overview === SAVINGS_OVER_16000 && scenario.representative === 'Applicant';
  if (!runnable) {
    return blankResult(scenario, 'Not run');
  }

  const outcome = await completeSavingsOver16000(pages);
  const passed = outcome.actualLetterTemplate === scenario.expectedLetterTemplate && outcome.actualLetterTemplate !== '';
  const result: LetterScenarioResult = {
    ...scenario,
    actualLetterTemplate: outcome.actualLetterTemplate,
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

async function completeSavingsOver16000(pages: SavingsJourney) {
  await submitPersonalDetails(pages.homePage, pages.personalDetailsPage, patOlder);
  await pages.applicationDetailsPage.fillStandard(standardFee, dateParts(new Date()));
  await pages.applicationDetailsPage.next();
  await pages.savingsInvestmentsPage.choose16000OrMore();
  await pages.savingsInvestmentsPage.next();
  await pages.summaryPage.heading().waitFor({ state: 'visible' });
  await pages.summaryPage.complete();
  await pages.confirmationPage.reference().waitFor({ state: 'visible' });
  await pages.confirmationPage.letter().waitFor({ state: 'visible' });
  const applicationReference = (await pages.confirmationPage.reference().innerText()).trim();
  const letterText = await pages.confirmationPage.letter().innerText();
  return {
    applicationReference,
    letterText,
    actualLetterTemplate: matchLetterTemplate(letterText),
  };
}
