import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class IncomePage extends FormPage {
  readonly path = /\/applications\/\d+\/incomes$/;

  constructor(page: Page) {
    super(page);
  }

  async fillMonthlyIncome(amount: string) {
    await this.page.getByLabel('In question 13, what income has been entered?').fill(amount);
  }

  async chooseLastCalendarMonth() {
    await this.page.getByRole('radio', { name: 'Last calendar month' }).check();
  }

  async fillLastMonth(amount: string) {
    await this.fillMonthlyIncome(amount);
    await this.chooseLastCalendarMonth();
  }
}
