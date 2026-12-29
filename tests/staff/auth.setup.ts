import fs from 'node:fs';
import { test as setup, expect } from '@playwright/test';
import { SignInPage } from '@pages/staff/SignInPage';
import { adminAuthFile, staffAuthFile } from '@support/staff/adminSession';
import { adminCredentials, staffCredentials } from '@support/testData';

const sessionFreshForMs = 45 * 60 * 1000;

function sessionIsFresh(authFile: string) {
  if (!fs.existsSync(authFile)) {
    return false;
  }
  const saved = JSON.parse(fs.readFileSync(authFile, 'utf8')) as {
    cookies?: { name: string; expires: number }[];
  };
  const session = saved.cookies?.find((cookie) => cookie.name.includes('session'));
  if (!session) {
    return false;
  }
  if (session.expires > 0 && session.expires * 1000 < Date.now()) {
    return false;
  }
  return Date.now() - fs.statSync(authFile).mtimeMs < sessionFreshForMs;
}

setup('sign in', { tag: ['@smoke', '@e2e'] }, async ({ page }) => {
  if (sessionIsFresh(staffAuthFile)) {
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

setup('admin sign in', { tag: ['@e2e'] }, async ({ page }) => {
  if (sessionIsFresh(adminAuthFile)) {
    return;
  }
  const { email, password } = adminCredentials();
  const signInPage = new SignInPage(page);
  await signInPage.goto();
  await signInPage.signIn(email, password);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
  await page.context().storageState({ path: adminAuthFile });
});
