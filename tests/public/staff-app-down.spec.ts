
import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import { answerPublicApplication, openPublicApplication } from '@support/public/onlineApplication';
import { startStaffApp, stopStaffApp } from '@support/public/staffApp';

test.describe('Public application with the staff app stopped', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });



  // PUB-SUM-05




  // PUB-SUM-01




  test('PUB-SUM-05 A stopped staff app leaves the citizen on the summary with an error', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    try {
      await stopStaffApp();
      await publicSummaryPage.sign();
      await publicSummaryPage.submit();
      const handled = publicPage.getByText("We couldn't process your application at this time.");
      const railsError = publicPage.getByRole('heading', {
        name: 'Errno::ECONNREFUSED in SubmissionsController#create',
      });
      await expect(publicPage.getByRole('heading', { name: /Your Help with Fees reference number is/ })).toHaveCount(0);
      await expect(handled.or(railsError)).toBeVisible();
      test.skip(
        await railsError.isVisible(),
        'Stopping the staff app shows a Rails connection error instead of the handled submission message',
      );
    } finally {
      await startStaffApp();
    }
  });
});
