import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class CheckDetailsPage extends BasePage {
  readonly path = /\/online_applications\/\d+(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  async completeProcessing() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }
}
