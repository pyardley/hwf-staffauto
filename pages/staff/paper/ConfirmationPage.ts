import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class ConfirmationPage extends BasePage {
  readonly path = /\/applications\/\d+\/paper\/confirmation$/;

  constructor(page: Page) {
    super(page);
  }

  // The reference is a <strong> with no accessible name of its own.
  reference() {
    return this.page.locator('.reference-number');
  }

  // Rendered letter body. The page does not show the I18n key.
  letter() {
    return this.page.locator('.confirmation-letter');
  }
}
