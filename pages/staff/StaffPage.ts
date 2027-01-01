import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class StaffPage extends BasePage {
  readonly path = '/users';

  constructor(page: Page) {
    super(page);
  }

  async filterActive() {
    await this.page.getByLabel('Activity').selectOption('active');
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async filterActivity(activity: 'active' | 'inactive') {
    await this.page.getByLabel('Activity').selectOption(activity);
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async filterOffice(officeName: string) {
    await this.page.getByLabel('Office').selectOption({ label: officeName });
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async clearFilter() {
    await this.page.getByRole('link', { name: 'Clear' }).click();
  }

  async openSearch() {
    await this.page.getByRole('link', { name: 'Search staff' }).click();
  }

  async searchByName(name: string) {
    await this.page.getByLabel('Name').fill(name);
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async searchByOffice(officeName: string) {
    // The search form labels the office field as office_id, but the select id is office.
    await this.page.locator('select[name="office"]').selectOption({ label: officeName });
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async openDeletedStaff() {
    await this.page.getByRole('link', { name: 'Deleted staff' }).click();
  }

  async restoreStaff(email: string) {
    const row = this.page.getByRole('row').filter({ hasText: email });
    await row.getByRole('link', { name: 'Restore staff member' }).click();
  }

  async changeDetails(email: string) {
    const row = this.page.getByRole('row').filter({ hasText: email });
    await row.getByRole('link', { name: 'Change details' }).click();
  }
}
