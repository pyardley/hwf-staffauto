import { test, expect } from '@fixtures/fixtures';
import {
  failedBenefitLettersBlocked,
  readLetterScenarios,
  recordLetterScenarioResult,
  runScenario,
  scenarioOutputPath,
  type LetterScenario,
  type LetterScenarioResult,
} from '@support/staff/paper/letterScenarios';

test.describe('Letter templates', { tag: '@e2e' }, () => {
  // ST-7.8
  // ST-7.9
  // ST-7.10
  // ST-7.11
  // ST-7.12
  // ST-7.13
  // ST-7.14
  // ST-7.15
  // ST-7.16
  // ST-7.17
  // ST-7.18
  // ST-2.45
  // ST-2.46
  // ST-2.47
  // ST-2.48
  for (const scenario of readLetterScenarios()) {
    // ST-7.8
    test(`ST-7.8 ${scenario.scenarioId} matches the confirmation letter`, async ({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      partnerDetailsPage,
      applicationDetailsPage,
      feeApprovalPage,
      savingsInvestmentsPage,
      benefitsPage,
      benefitEvidencePage,
      childrenPage,
      incomeKindPage,
      partnerIncomeKindPage,
      incomePage,
      declarationPage,
      representativePage,
      summaryPage,
      confirmationPage,
      evidenceCheckPage,
      partPaymentPage,
      partPaymentAccuracyPage,
      partPaymentSummaryPage,
      partPaymentConfirmationPage,
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
      onlineApplicationDetailsPage,
      onlineFeeApprovalPage,
      onlineBenefitEvidencePage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
    }) => {
      if (failedBenefitLettersBlocked(scenario)) {
        recordLetterScenarioResult(notRun(scenario));
        test.skip(true, 'DWP evidence check is disabled, so paper evidence No cannot be processed');
      }

      let result: LetterScenarioResult;
      try {
        result = await runScenario(scenario, {
          homePage,
          feeStatusPage,
          personalDetailsPage,
          partnerDetailsPage,
          applicationDetailsPage,
          feeApprovalPage,
          savingsInvestmentsPage,
          benefitsPage,
          benefitEvidencePage,
          childrenPage,
          incomeKindPage,
          partnerIncomeKindPage,
          incomePage,
          declarationPage,
          representativePage,
          summaryPage,
          confirmationPage,
          evidenceCheckPage,
          partPaymentPage,
          partPaymentAccuracyPage,
          partPaymentSummaryPage,
          partPaymentConfirmationPage,
          publicHomePage,
          checklistPage,
          questionPage,
          publicSummaryPage,
          publicConfirmationPage,
          onlineApplicationDetailsPage,
          onlineFeeApprovalPage,
          onlineBenefitEvidencePage,
          onlineCheckDetailsPage,
          onlineConfirmationPage,
        });
      } catch (error) {
        recordLetterScenarioResult(failedRun(scenario));
        throw error;
      }
      recordLetterScenarioResult(result);
      expect(result.status, `${scenario.scenarioId}. See ${scenarioOutputPath}`).toBe('Pass');
    });
  }
});

function notRun(scenario: LetterScenario): LetterScenarioResult {
  return { ...scenario, actualLetterTemplate: '', applicationReference: '', status: 'Not run' };
}

function failedRun(scenario: LetterScenario): LetterScenarioResult {
  return { ...scenario, actualLetterTemplate: '', applicationReference: '', status: 'Fail' };
}
