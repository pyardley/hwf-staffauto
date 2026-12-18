import { test, expect } from '@fixtures/fixtures';
import { runLetterScenarios, scenarioOutputPath } from '@support/staff/paper/letterScenarios';

test.describe('Letter templates', { tag: '@e2e' }, () => {
  test('data-driven scenarios match the confirmation letter', async ({
    homePage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    incomePage,
    declarationPage,
    representativePage,
    summaryPage,
    confirmationPage,
  }) => {
    const results = await runLetterScenarios({
      homePage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      incomePage,
      declarationPage,
      representativePage,
      summaryPage,
      confirmationPage,
    });
    const failed = results.filter((result) => result.status === 'Fail');
    expect(failed, `See ${scenarioOutputPath}`).toEqual([]);
  });
});
