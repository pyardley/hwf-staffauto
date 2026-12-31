import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { changeLinkName, summaryListValue } from '@support/summaryList';

export class SummaryPage extends BasePage {
  readonly path = /\/applications\/\d+\/summary$/;

  constructor(page: Page) {
    super(page);
  }

  heading() {
    // The summary template and the pre-UCD partial each render this heading.
    return this.page.getByRole('heading', { level: 1, name: 'Check details' }).first();
  }

  valueFor(label: string) {
    return summaryListValue(this.page, label);
  }

  changeLink(field: string) {
    return this.page.getByRole('link', { name: changeLinkName(field) });
  }

  async complete() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  async change(field: string) {
    await this.changeLink(field).click();
  }

  async changeFullName() {
    await this.change('Full name');
  }
}
