import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class IncomePage extends FormPage {
  readonly path = /\/applications\/\d+\/dependents$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseNoChildren() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseYesChildren() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
  }

  async fillMonthlyIncome(amount: string) {
    await this.page.getByLabel('Total monthly income').fill(amount);
  }
}
