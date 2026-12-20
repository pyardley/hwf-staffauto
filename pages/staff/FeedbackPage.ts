import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class FeedbackPage extends BasePage {
  readonly path = '/feedback';

  constructor(page: Page) {
    super(page);
  }

  async submit(comment: string) {
    await this.page.getByRole('textbox').first().fill(comment);
    await this.page.getByRole('button', { name: /Send|Submit|Continue/ }).click();
  }
}
