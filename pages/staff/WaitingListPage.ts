import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class WaitingListPage extends BasePage {
  readonly path: string;

  constructor(page: Page, path: '/evidence_checks' | '/part_payments') {
    super(page);
    this.path = path;
  }

  heading() {
    return this.page.getByRole('heading', { level: 1 });
  }

  jurisdiction() {
    return this.page.getByRole('combobox', { name: 'Jurisdiction' });
  }

  async filterByFirstJurisdiction() {
    const options = this.jurisdiction().locator('option');
    const value = await options.nth(1).getAttribute('value');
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

  async chooseOldestFirst() {
    await this.page.getByRole('radio', { name: 'Oldest first' }).check();
  }

  async chooseNewestFirst() {
    await this.page.getByRole('radio', { name: 'Newest first' }).check();
  }

  async chooseThenBy(value: 'form_name' | 'case_number' | 'court_fee') {
    await this.page.getByRole('combobox', { name: 'Then by' }).selectOption(value);
  }

  async applySort() {
    await this.page.getByRole('button', { name: 'Apply' }).click();
  }

  async resetSort() {
    await this.page.getByRole('button', { name: 'Reset sorting' }).click();
  }

  async sortByColumn(name: string) {
    await this.page.getByRole('link', { name: new RegExp(`^${name}`) }).click();
  }
}
