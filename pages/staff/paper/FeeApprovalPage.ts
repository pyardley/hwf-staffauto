import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class FeeApprovalPage extends FormPage {
  readonly path = /\/applications\/\d+\/approve$/;

  constructor(page: Page) {
    super(page);
  }

  async fillManager(firstName: string, lastName: string) {
    await this.page.getByLabel('Fee manager first name').fill(firstName);
    await this.page.getByLabel('Fee manager last name').fill(lastName);
  }
}
