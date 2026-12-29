import fs from 'node:fs';
import { expect, Page } from '@playwright/test';
import { SignInPage } from '@pages/staff/SignInPage';
import { adminCredentials, staffCredentials } from '@support/testData';

export const staffAuthFile = 'playwright/.auth/staff.json';
export const adminAuthFile = 'playwright/.auth/admin.json';

export async function signInAsAdmin(page: Page, signInPage: SignInPage) {
  await useSavedSession(page, signInPage, adminAuthFile, adminCredentials(), 'Find an application');
}

export async function restoreStaffSession(page: Page, signInPage: SignInPage) {
  await useSavedSession(page, signInPage, staffAuthFile, staffCredentials(), 'Start now');
}

async function useSavedSession(
  page: Page,
  signInPage: SignInPage,
  authFile: string,
  credentials: { email: string; password: string },
  ready: 'Find an application' | 'Start now',
) {
  await page.context().clearCookies();
  if (fs.existsSync(authFile)) {
    const saved = JSON.parse(fs.readFileSync(authFile, 'utf8')) as {
      cookies?: Parameters<ReturnType<Page['context']>['addCookies']>[0];
    };
    if (saved.cookies?.length) {
      await page.context().addCookies(saved.cookies);
    }
  }
  await page.goto('/');
  if (page.url().includes('/users/sign_in')) {
    await signInPage.signIn(credentials.email, credentials.password);
  }
  if (ready === 'Find an application') {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
  } else {
    await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  }
  await page.context().storageState({ path: authFile });
}
