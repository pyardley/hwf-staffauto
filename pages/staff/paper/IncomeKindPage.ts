import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class IncomeKindPage extends FormPage {
  readonly path = /\/applications\/\d+\/income_kind_applicants$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseWages() {
    await this.page.getByRole('checkbox', { name: 'Wages before tax and National Insurance are taken off' }).check();
  }
}
