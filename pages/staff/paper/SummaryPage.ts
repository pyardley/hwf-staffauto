import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class SummaryPage extends BasePage {
  readonly path = /\/applications\/\d+\/summary$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    // The summary template and the pre-UCD partial each render this heading.
    return this.page.getByRole('heading', { level: 1, name: 'Check details' }).first();
  }

  async complete() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  async changeFullName() {
    await this.page.getByRole('link', { name: /Change\s*Full name/ }).click();
  }
}
