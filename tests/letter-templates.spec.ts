import { test, expect } from '@fixtures/fixtures';
import { runLetterScenarios, scenarioOutputPath } from '@support/letterScenarios';

test.describe('Letter templates', { tag: '@e2e' }, () => {
  test('Savings £16,000 or more matches the confirmation letter', async ({
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    summaryPage,
    confirmationPage,
  }) => {
    const results = await runLetterScenarios({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      summaryPage,
      confirmationPage,
    });
    const failed = results.filter((result) => result.status === 'Fail');
    expect(failed, `See ${scenarioOutputPath}`).toEqual([]);
  });
});
