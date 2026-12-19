import { test, expect } from '@fixtures/fixtures';
import { runLetterScenarios, scenarioOutputPath } from '@support/staff/paper/letterScenarios';

test.describe('Letter templates', { tag: '@e2e' }, () => {
  test('data-driven scenarios match the confirmation letter', async ({
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
    incomeKindPage,
    incomePage,
    declarationPage,
    representativePage,
    summaryPage,
    confirmationPage,
    evidenceCheckPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    onlineApplicationDetailsPage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    const results = await runLetterScenarios({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      childrenPage,
      incomeKindPage,
      incomePage,
      declarationPage,
      representativePage,
      summaryPage,
      confirmationPage,
      evidenceCheckPage,
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
      onlineApplicationDetailsPage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
    });
    const failed = results.filter((result) => result.status === 'Fail');
    expect(failed, `See ${scenarioOutputPath}`).toEqual([]);
  });
});
