import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class ConfirmationPage extends PublicPage {
  readonly path = /\/applications\/[^/]+\/confirmation/;

  constructor(page: Page) {
    super(page);
  }

  referenceHeading() {
    return this.page.getByRole('heading', { level: 2, name: /Your Help with Fees reference number is/ });
  }

  async finish() {
    await this.page.getByRole('button', { name: 'Finish application' }).click();
  }

  async confirmReference() {
    // The online confirmation label is not tied to the checkbox id.
    await this.page.locator('.govuk-checkboxes__input').check();
  }
}
