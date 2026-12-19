import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class PartPaymentAccuracyPage extends BasePage {
  readonly path = /\/part_payments\/\d+\/accuracy$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    return this.page.getByRole('heading', { level: 1, name: 'Is the part-payment ready to process?' });
  }

  async chooseReady() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
  }

  async chooseNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async fillReason(reason: string) {
    await this.page.getByLabel('Describe the problem with the part-payment').fill(reason);
  }

  async chooseNotReady(reason: string) {
    await this.chooseNo();
    await this.fillReason(reason);
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }
}
