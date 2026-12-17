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

  // Over 66 (or a partner over 66) reveals this after "£3,000 or more".
  async choose16000OrMore() {
    await this.page.getByRole('radio', { name: '£3,000 or more', exact: true }).check();
    const overMaximum = this.page.getByRole('radio', { name: '£16,000 or more', exact: true });
    await overMaximum.waitFor({ state: 'visible' });
    await overMaximum.check();
  }
}
