import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class PartPaymentConfirmationPage extends BasePage {
  readonly path = /\/part_payments\/\d+\/confirmation$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    return this.page.getByRole('heading', { level: 1, name: 'Processing complete' });
  }

  // Shown when the part payment is not ready. A payment that is ready has no letter.
  letter() {
    return this.page.locator('.evidence-confirmation-letter');
  }
}
