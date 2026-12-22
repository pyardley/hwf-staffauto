import { Page } from '@playwright/test';

export class StaffNavigation {
  constructor(private readonly page: Page) {}

  // Rails UJS turns this link into a DELETE. The click waits for the sign-in form.
  async signOut() {
    await this.page.getByRole('link', { name: 'Sign out' }).click();
    await this.page.getByLabel('Email').waitFor();
  }

  async viewStaff() {
    await this.page.getByRole('link', { name: 'View staff' }).click();
    await this.page.getByRole('heading', { level: 1, name: 'Staff' }).waitFor();
  }

  viewStaffLink() {
    return this.page.getByRole('link', { name: 'View staff' });
  }

  viewOfficeLink() {
    return this.page.getByRole('link', { name: 'View office', exact: true });
  }

  viewProfileLink() {
    return this.page.getByRole('link', { name: 'View profile' });
  }

  async viewOffice() {
    await this.viewOfficeLink().click();
    await this.page.getByRole('heading', { level: 1, name: 'Office details' }).waitFor();
  }
}
