import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type StaffRole = 'User' | 'Manager';

export class ChangeStaffDetailsPage extends BasePage {
  readonly path = /\/users\/\d+\/edit(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  async chooseRole(role: StaffRole) {
    await this.page.getByRole('radio', { name: role, exact: true }).check();
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save changes' }).click();
  }
}
