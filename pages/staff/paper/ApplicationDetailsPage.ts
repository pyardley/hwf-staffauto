import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class ApplicationDetailsPage extends FormPage {
  readonly path = /\/applications\/\d+\/details$/;

  constructor(page: Page) {
    super(page);
  }

  async selectFirstJurisdiction() {
    const group = this.page.getByRole('group', { name: 'Select jurisdiction' });
    await group.getByRole('radio').first().check();
  }

  async fillStandard(fee: string) {
    await this.page.getByLabel('How much is the court or tribunal fee?').fill(fee);
    await this.selectFirstJurisdiction();
    await this.page.getByLabel('Form number').fill('N1');
    await this.page.getByLabel('Case number').fill('CASE123');
  }

  probateCase() {
    return this.page.getByRole('checkbox', { name: 'This is a probate case' });
  }

  deceasedName() {
    return this.page.getByLabel('Name of the deceased');
  }

  dateOfDeath() {
    return this.page.locator('#application_date_of_death');
  }
}
