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

  async changeDetails(email: string) {
    const row = this.page.getByRole('row').filter({ hasText: email });
    await row.getByRole('link', { name: 'Change details' }).click();
  }
}
