import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class ConfirmationPage extends BasePage {
  readonly path = /\/applications\/\d+\/digital\/confirmation(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  reference() {
    return this.page.locator('.reference-number');
  }

  letter() {
    return this.page.locator('.confirmation-letter');
  }
}
