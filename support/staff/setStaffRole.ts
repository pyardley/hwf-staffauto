import { Page } from '@playwright/test';
import { StaffNavigation } from '@components/StaffNavigation';
import { ChangeStaffDetailsPage, StaffRole } from '@pages/staff/ChangeStaffDetailsPage';
import { SignInPage } from '@pages/staff/SignInPage';
import { StaffPage } from '@pages/staff/StaffPage';
import { adminCredentials, staffCredentials } from '@support/testData';

const staffAuthFile = 'playwright/.auth/staff.json';

type StaffRoleChange = {
  page: Page;
  signInPage: SignInPage;
  staffPage: StaffPage;
  changeStaffDetailsPage: ChangeStaffDetailsPage;
};

export async function setStaffRole(journey: StaffRoleChange, role: StaffRole) {
  const navigation = new StaffNavigation(journey.page);
  const staff = staffCredentials();
  const admin = adminCredentials();

  await journey.page.goto('/');
  if (journey.page.url().includes('/users/sign_in')) {
    await signInAndLeaveForm(journey, staff.email, staff.password);
  }
  await navigation.signOut();
  await signInAndLeaveForm(journey, admin.email, admin.password);
  await navigation.viewStaff();
  await journey.staffPage.filterActive();
  await journey.staffPage.changeDetails(staff.email);
  await journey.changeStaffDetailsPage.chooseRole(role);
  await journey.changeStaffDetailsPage.save();
  await navigation.signOut();
  await signInAndLeaveForm(journey, staff.email, staff.password);
  await journey.page.getByRole('button', { name: 'Start now' }).waitFor();
  await journey.page.context().storageState({ path: staffAuthFile });
}

async function signInAndLeaveForm(journey: StaffRoleChange, email: string, password: string) {
  await journey.signInPage.signIn(email, password);
  try {
    await journey.page.waitForURL((url) => !url.pathname.includes('/users/sign_in'), { timeout: 15_000 });
  } catch {
    throw new Error(`Sign-in failed for ${email}. Check the email and password in .env.`);
  }
}
