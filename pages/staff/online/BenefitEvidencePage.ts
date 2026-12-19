import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class BenefitEvidencePage extends BasePage {
  readonly path = /\/online_applications\/\d+\/benefits$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseYes() {
    await this.page.getByRole('radio', { name: /Yes, by selecting this option/ }).check();
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }
}
