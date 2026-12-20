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
    const over66Choice = this.page.getByRole('radio', { name: over66 ? 'Yes' : 'No', exact: true });
    await over66Choice.waitFor({ state: 'visible', timeout: 30_000 });
    await over66Choice.check();
    if (!over66) {
      const amountField = this.page.getByLabel('Total savings and investments');
      await amountField.waitFor({ state: 'visible', timeout: 30_000 });
      await amountField.fill(amount);
    }
  }

  async choose16000OrMore() {
    await this.page.getByRole('radio', { name: '£16,000 or more', exact: true }).check();
  }
}
