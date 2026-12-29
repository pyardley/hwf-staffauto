// spec: specs/public/full-regression.md

import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { test } from '@fixtures/fixtures';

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
});

async function expectNoSeriousViolations(page: import('@playwright/test').Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  expect(serious, serious.map((violation) => `${violation.id}: ${violation.help}`).join('\n')).toEqual([]);
}
