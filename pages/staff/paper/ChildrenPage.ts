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

  async fillAgeBands(aged0To13: string, aged14Plus: string) {
    await this.chooseYes();
    await this.page.getByLabel('Children aged 0 to 13 years').fill(aged0To13);
    await this.page.getByLabel('Children aged 14+ years').fill(aged14Plus);
  }
}
