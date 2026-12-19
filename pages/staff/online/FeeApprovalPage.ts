import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class FeeApprovalPage extends BasePage {
  readonly path = /\/online_applications\/\d+\/approve$/;

  constructor(page: Page) {
    super(page);
  }

  async fillManager(firstName: string, lastName: string) {
    await this.page.getByLabel('Fee manager first name').fill(firstName);
    await this.page.getByLabel('Fee manager last name').fill(lastName);
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }
}
