import { Locator, Page } from '@playwright/test';
import { FormPage } from './FormPage';
import { DateParts } from '@support/testData';

export class FeeStatusPage extends FormPage {
  readonly path = /\/applications\/\d+\/fee_status$/;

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

  private async fillPart(field: Locator, value: string, notifyKeyup: boolean) {
    await field.fill(value);
    if (notifyKeyup) {
      await field.press('End');
    }
  }

  async fillReceived(parts: DateParts) {
    await this.fillDate('date_received', parts, false);
  }

  async chooseNotRefund() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseRefund() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.locator('#application_day_date_fee_paid').waitFor({ state: 'visible' });
  }

  dateFeePaidDay() {
    return this.page.locator('#application_day_date_fee_paid');
  }

  async markRefund(feePaid: DateParts) {
    await this.chooseRefund();
    await this.fillDate('date_fee_paid', feePaid, true);
  }

  discretionApplied() {
    return this.page.locator('#application_discretion_applied');
  }

  async chooseDiscretionNo() {
    await this.discretionApplied().getByRole('radio', { name: 'No' }).check();
  }

  async chooseDiscretionYes(managerName: string, reason: string) {
    await this.discretionApplied().waitFor({ state: 'visible', timeout: 30_000 });
    await this.discretionApplied().getByRole('radio', { name: 'Yes' }).check();
    const manager = this.page.getByLabel('Delivery Manager name');
    await manager.waitFor({ state: 'visible', timeout: 30_000 });
    await manager.fill(managerName);
    await this.page.getByLabel(/Discretion reasons?/).fill(reason);
  }

  async discretionVisible() {
    return this.discretionApplied().getByRole('radio', { name: 'Yes' }).isVisible();
  }

  async fillNotRefund(received: DateParts) {
    await this.fillReceived(received);
    await this.chooseNotRefund();
  }
}
