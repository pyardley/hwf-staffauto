import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ProcessedApplicationsPage extends BasePage {
  readonly path = '/processed_applications';

  constructor(page: Page) {
    super(page);
  }

  async open(reference: string) {
    await this.page.getByRole('link', { name: reference, exact: true }).click();
  }

  async openDelete() {
    await this.page.locator('summary').getByText('Delete application').click();
  }

  async chooseDeleteReason(reason: string) {
    await this.page.getByLabel('Select the reason why the application needs to be deleted').selectOption({ label: reason });
  }

  async fillDeleteDescription(description: string) {
    await this.page.getByLabel('Describe why the application needs to be deleted').fill(description);
  }

  async deleteApplication() {
    await this.page.getByRole('button', { name: 'Delete application' }).click();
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
