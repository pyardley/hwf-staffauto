import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { changeLinkName, summaryListValue } from '@support/summaryList';

export class PartPaymentSummaryPage extends BasePage {
  readonly path = /\/part_payments\/\d+\/summary$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    return this.page.getByRole('heading', { level: 1, name: 'Check details' });
  }

  paymentResult() {
    return this.page.getByRole('heading', { level: 2, name: /The applicant has paid/ });
  }

  notReadyResult() {
    return this.page.getByRole('heading', {
      level: 2,
      name: 'The applicant will need to make a new application',
    });
  }

  async complete() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  valueFor(label: string) {
    return summaryListValue(this.page, label);
  }

  changeLink(field: string) {
    return this.page.getByRole('link', { name: changeLinkName(field) });
  }

  async change(field: string) {
    await this.changeLink(field).click();
  }
}
