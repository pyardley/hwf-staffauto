import { Locator, Page } from '@playwright/test';
import { FormPage } from './FormPage';
import { DateParts } from '@support/testData';

export class ApplicationDetailsPage extends FormPage {
  readonly path = /\/applications\/\d+\/details$/;

  constructor(page: Page) {
    super(page);
  }

  // The legend sits in a fieldset, but the day, month and year inputs are
  // siblings of that fieldset, so they are not inside the group role.
  private async fillDate(field: string, parts: DateParts, notifyKeyup: boolean) {
    await this.fillPart(this.page.locator(`#application_day_${field}`), parts.day, notifyKeyup);
    await this.fillPart(this.page.locator(`#application_month_${field}`), parts.month, notifyKeyup);
    await this.fillPart(this.page.locator(`#application_year_${field}`), parts.year, notifyKeyup);
  }

  // The refund date listener is bound to keyup, which fill() does not fire.
  private async fillPart(field: Locator, value: string, notifyKeyup: boolean) {
    await field.fill(value);
    if (notifyKeyup) {
      await field.press('End');
    }
  }

  async fillReceived(parts: DateParts) {
    await this.fillDate('date_received', parts, false);
  }

  async fillFeePaid(parts: DateParts) {
    await this.fillDate('date_fee_paid', parts, true);
  }

  async selectFirstJurisdiction() {
    const group = this.page.getByRole('group', { name: 'Select jurisdiction' });
    await group.getByRole('radio').first().check();
  }

  async fillStandard(fee: string, received: DateParts) {
    await this.fillReceived(received);
    await this.page.getByLabel('How much is the court or tribunal fee?').fill(fee);
    await this.selectFirstJurisdiction();
    await this.page.getByLabel('Form number').fill('N1');
    await this.page.getByLabel('Case number').fill('CASE123');
  }

  async markRefund(feePaid: DateParts) {
    await this.refundCase().check();
    await this.page.locator('#application_day_date_fee_paid').waitFor({ state: 'visible' });
    await this.fillFeePaid(feePaid);
  }

  probateCase() {
    return this.page.getByRole('checkbox', { name: 'This is a probate case' });
  }

  refundCase() {
    return this.page.getByRole('checkbox', { name: 'This is a refund case' });
  }

  deceasedName() {
    return this.page.getByLabel('Name of the deceased');
  }

  dateOfDeath() {
    return this.page.locator('#application_date_of_death');
  }

  dateFeePaid() {
    return this.page.locator('#application_date_fee_paid');
  }

  discretionApplied() {
    return this.page.locator('#application_discretion_applied');
  }

  async chooseDiscretionNo() {
    await this.discretionApplied().getByRole('radio', { name: 'No' }).check();
  }
}
