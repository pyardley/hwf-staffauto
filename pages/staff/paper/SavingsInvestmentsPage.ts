import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class SavingsInvestmentsPage extends FormPage {
  readonly path = /\/applications\/\d+\/savings_investments$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseUnder4250() {
    await this.page.getByRole('radio', { name: 'Less than £4,250' }).check();
  }

  async chooseBetween(amount: string, over66: boolean) {
    await this.page.getByRole('radio', { name: 'Between £4,250 and £15,999' }).check();
    await this.page.getByRole('radio', { name: over66 ? 'Yes' : 'No', exact: true }).check();
    if (!over66) {
      await this.page.getByLabel('Total savings and investments').fill(amount);
    }
  }

  async choose16000OrMore() {
    await this.page.getByRole('radio', { name: '£16,000 or more', exact: true }).check();
  }
}
