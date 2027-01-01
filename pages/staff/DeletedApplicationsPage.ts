import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DeletedApplicationsPage extends BasePage {
  readonly path = '/deleted_applications';

  constructor(page: Page) {
    super(page);
  }

  async open(reference: string) {
    await this.page.getByRole('link', { name: reference, exact: true }).click();
  }

  jurisdiction() {
    return this.page.getByRole('combobox', { name: 'Jurisdiction' });
  }

  async filterByFirstJurisdiction() {
    const value = await this.jurisdiction().locator('option').nth(1).getAttribute('value');
    if (!value) {
      throw new Error('No jurisdiction option besides All');
    }
    await this.jurisdiction().selectOption(value);
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }

  async filterByName(name: string) {
    await this.jurisdiction().selectOption({ label: name });
    await this.page.getByRole('button', { name: 'Filter' }).click();
  }
}
