import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class ApplicationDetailsPage extends FormPage {
  readonly path = /\/applications\/\d+\/details$/;
  lastJurisdiction = '';

  constructor(page: Page) {
    super(page);
  }

  async firstJurisdictionName() {
    const radio = this.page.getByRole('group', { name: 'Select jurisdiction' }).getByRole('radio').first();
    return radio.evaluate((element) => {
      const input = element as HTMLInputElement;
      return input.labels?.[0]?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    });
  }

  async selectFirstJurisdiction() {
    const group = this.page.getByRole('group', { name: 'Select jurisdiction' });
    await group.getByRole('radio').first().check();
    this.lastJurisdiction = await this.firstJurisdictionName();
  }

  async fillStandard(fee: string) {
    await this.page.getByLabel('How much is the court or tribunal fee?').fill(fee);
    await this.selectFirstJurisdiction();
    await this.page.getByLabel('Form number').fill('N1');
    await this.page.getByLabel('Case number').fill('CASE123');
  }

  feeSearch() {
    return this.page.getByLabel('Fee search (Fee amount, jurisdiction, service type, event type)');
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

  async markProbate(deceasedName: string, dateOfDeath: { day: string; month: string; year: string }) {
    await this.probateCase().check();
    await this.deceasedName().fill(deceasedName);
    await this.page.locator('#application_day_date_of_death').fill(dateOfDeath.day);
    await this.page.locator('#application_month_date_of_death').fill(dateOfDeath.month);
    await this.page.locator('#application_year_date_of_death').fill(dateOfDeath.year);
  }

  async markEmergency(reason: string) {
    await this.page.getByRole('checkbox', { name: 'This is an emergency case' }).check();
    await this.page.getByLabel('Reason for emergency').fill(reason);
  }
}
