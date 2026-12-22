import { expect, Page } from '@playwright/test';
import { StaffNavigation } from '@components/StaffNavigation';
import { SignInPage } from '@pages/staff/SignInPage';
import { adminCredentials, staffCredentials } from '@support/testData';

const staffAuthFile = 'playwright/.auth/staff.json';

export async function signInAsAdmin(page: Page, signInPage: SignInPage) {
  await page.context().clearCookies();
  await signInPage.goto();
  const admin = adminCredentials();
  await signInPage.signIn(admin.email, admin.password);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find an application');
}

export async function restoreStaffSession(page: Page, signInPage: SignInPage) {
  const navigation = new StaffNavigation(page);
  if (page.url().includes('/users/sign_in')) {
    // Already on the sign-in form.
  } else if ((await navigation.viewProfileLink().count()) > 0) {
    await navigation.signOut();
  } else {
    await page.context().clearCookies();
    await signInPage.goto();
  }
  const staff = staffCredentials();
  await signInPage.signIn(staff.email, staff.password);
  await expect(page.getByRole('button', { name: 'Start now' })).toBeVisible();
  await page.context().storageState({ path: staffAuthFile });
}
