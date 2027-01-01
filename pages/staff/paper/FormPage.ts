import { BasePage } from '../../BasePage';

export abstract class FormPage extends BasePage {
  errorSummary() {
    return this.page.getByRole('alert');
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }

  async back() {
    await this.page.getByRole('link', { name: 'Back to previous page' }).click();
  }
}
