import fs from 'node:fs';
import { test as setup, expect } from '@playwright/test';
import { SignInPage } from '@pages/staff/SignInPage';
import { staffCredentials } from '@support/testData';

const staffAuthFile = 'playwright/.auth/staff.json';
// Devise times the session out an hour after the last request. The saved
// cookie is rewritten after each staff page, so its age is that last request.
const sessionFreshForMs = 45 * 60 * 1000;

function staffSessionIsFresh() {
  if (!fs.existsSync(staffAuthFile)) {
    return false;
  }
  const saved = JSON.parse(fs.readFileSync(staffAuthFile, 'utf8')) as {
    cookies?: { name: string; expires: number }[];
  };
  const session = saved.cookies?.find((cookie) => cookie.name.includes('session'));
  if (!session) {
    return false;
  }
  if (session.expires > 0 && session.expires * 1000 < Date.now()) {
    return false;
  }
  return Date.now() - fs.statSync(staffAuthFile).mtimeMs < sessionFreshForMs;
}

setup('sign in', { tag: ['@smoke', '@e2e'] }, async ({ page }) => {
  if (staffSessionIsFresh()) {
    return;
  }
  const { email, password } = staffCredentials();
  const signInPage = new SignInPage(page);
  await signInPage.goto();
  await signInPage.signIn(email, password);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  await page.context().storageState({ path: staffAuthFile });
});
