import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class PartPaymentPage extends BasePage {
  readonly path = /\/part_payments\/\d+$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    return this.page.getByRole('heading', { level: 1, name: /Waiting for part-payment/ });
  }

  async start() {
    await this.page.getByRole('link', { name: 'Start now' }).click();
  }
}
