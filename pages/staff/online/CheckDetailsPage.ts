import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { changeLinkName, summaryListValue } from '@support/summaryList';

export class CheckDetailsPage extends BasePage {
  readonly path = /\/online_applications\/\d+(?:\?|$)/;

  constructor(page: Page) {
    super(page);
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

  async completeProcessing() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }
}
