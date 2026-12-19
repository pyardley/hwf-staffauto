import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class BenefitEvidencePage extends FormPage {
  readonly path = /\/applications\/\d+\/benefit_override\/paper_evidence$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseYes() {
    await this.page.getByRole('radio', { name: /Yes, by selecting this option/ }).check();
  }
}
