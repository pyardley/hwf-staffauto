import { test as setup, expect } from '@playwright/test';
import { SignInPage } from '@pages/staff/SignInPage';
import { staffCredentials } from '@support/testData';

setup('sign in', { tag: ['@smoke', '@e2e'] }, async ({ page }) => {
  const { email, password } = staffCredentials();
  const signInPage = new SignInPage(page);
  await signInPage.goto();
  await signInPage.signIn(email, password);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  await page.context().storageState({ path: 'playwright/.auth/staff.json' });
});
