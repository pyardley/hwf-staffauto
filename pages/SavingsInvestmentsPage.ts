import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class SavingsInvestmentsPage extends FormPage {
  readonly path = /\/applications\/\d+\/savings_investments$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseUnder3000() {
    await this.page.getByRole('radio', { name: 'Less than £3,000' }).check();
  }
}
