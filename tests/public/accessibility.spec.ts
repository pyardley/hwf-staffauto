// spec: specs/public/full-regression.md

import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';
import { expectNoSeriousViolations } from '@support/accessibility';
import {
  answerPublicApplication,
  openPublicApplication,
  submitPublicSummary,
} from '@support/public/onlineApplication';
import { reachPublicQuestion } from '@support/public/reachQuestion';

test.describe('Public application accessibility', { tag: '@e2e' }, () => {
  test('The home page has no serious accessibility violations', async ({ publicHomePage, publicPage }) => {
    await publicHomePage.goto();
    await publicHomePage.dismissCookies();
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);
  });

  test('The checklist has no serious accessibility violations', async ({
    publicHomePage,
    publicPage,
  }) => {
    await publicHomePage.start();
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);
  });

  test('The cookies page has no serious accessibility violations', async ({ cookiesPage, publicPage }) => {
    await cookiesPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);
  });

  test('The technical help page has no serious accessibility violations', async ({
    helpRequestPage,
    publicPage,
  }) => {
    await helpRequestPage.goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);
  });

  test('The terms and conditions page has no serious accessibility violations', async ({
    publicStaticPage,
    publicPage,
  }) => {
    await publicStaticPage('/terms_and_conditions').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toHaveText('Terms and conditions');
    await expectNoSeriousViolations(publicPage);
  });

  test('The privacy and accessibility statement pages have no serious accessibility violations', async ({
    publicStaticPage,
    publicPage,
  }) => {
    await publicStaticPage('/privacy-policy').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText('Privacy');
    await expectNoSeriousViolations(publicPage);

    await publicStaticPage('/accessibility-statement').goto();
    await expect(publicPage.getByRole('heading', { level: 1 })).toContainText('Accessibility statement');
    await expectNoSeriousViolations(publicPage);
  });

  test('Key public question pages have no serious accessibility violations', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicPage,
  }) => {
    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'fee');
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);

    await questionPage.continue();
    await expect(publicPage.getByRole('alert')).toBeVisible();
    await expectNoSeriousViolations(publicPage);

    await reachPublicQuestion(publicHomePage, checklistPage, questionPage, 'personal_detail');
    await expect(publicPage.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoSeriousViolations(publicPage);
  });

  test('Check details and confirmation have no serious accessibility violations', async ({
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicPage,
  }) => {
    await openPublicApplication(publicHomePage, checklistPage);
    await answerPublicApplication(questionPage);
    await expect(publicPage.getByRole('heading', { level: 1, name: 'Check details' })).toBeVisible();
    await expectNoSeriousViolations(publicPage);

    await submitPublicSummary(publicSummaryPage);
    await expect(publicPage.getByRole('heading', { level: 2, name: /Your Help with Fees reference number is/ })).toBeVisible();
    // The confirmation checkbox label `for` does not match the checkbox id.
    await expectNoSeriousViolations(publicPage, ['#forms_reference_confirm_reference_confirm']);
  });
});
