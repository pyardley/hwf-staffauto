import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class ChildrenPage extends FormPage {
  readonly path = /\/applications\/\d+\/dependents$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseYes() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
  }
}
