// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import { reachDeclaration, signAsApplicant } from '@support/staff/paper/steps';

test.describe('Search and application lists', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('A blank search shows an error', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('');

    await expect(page.getByText('Enter a search term')).toBeVisible();
  });

  test('An unknown reference shows no results', async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.searchForApplication('ZZZ-NO-SUCH-REF');

    await expect(page.getByText('No results found')).toBeVisible();
  });

  test('A processed application can be found and opened', async ({
    page,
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
    summaryPage,
    confirmationPage,
    processedApplicationsPage,
  }) => {
    await reachDeclaration(
      {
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
      },
      '5000',
    );
    await signAsApplicant({ declarationPage });
    await summaryPage.complete();
    const reference = (await confirmationPage.reference().innerText()).trim();

    await homePage.goto();
    await homePage.searchForApplication(reference);
    await expect(page.getByRole('link', { name: reference }).first()).toBeVisible();

    await processedApplicationsPage.goto();
    await expect(processedApplicationsPage.heading()).toHaveText('Processed applications');
  });

  test('Deleted applications list opens', async ({ deletedApplicationsPage }) => {
    await deletedApplicationsPage.goto();
    await expect(deletedApplicationsPage.heading()).toHaveText('Deleted applications');
  });

  test('Waiting for evidence list opens', async ({ page, homePage }) => {
    await homePage.goto();
    await page.getByRole('link', { name: 'Waiting for evidence' }).click();
    await expect(page).toHaveURL(/\/evidence_checks/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Waiting for evidence');
  });
});
