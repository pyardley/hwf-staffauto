import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ConfirmationPage extends BasePage {
  readonly path = /\/applications\/\d+\/paper\/confirmation$/;

  constructor(page: Page) {
    super(page);
  }

  // The reference is a <strong> with no accessible name of its own.
  reference() {
    return this.page.locator('.reference-number');
  }
}
