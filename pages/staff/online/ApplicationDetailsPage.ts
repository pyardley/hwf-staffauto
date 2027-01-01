import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { DateParts } from '@support/testData';

export class ApplicationDetailsPage extends BasePage {
  readonly path = /\/online_applications\/\d+\/edit(?:\?|$)/;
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

  private async fillDate(prefix: string, parts: DateParts, notifyKeyup = false) {
    await this.fillPart(`#online_application_day_${prefix}`, parts.day, notifyKeyup);
    await this.fillPart(`#online_application_month_${prefix}`, parts.month, notifyKeyup);
    await this.fillPart(`#online_application_year_${prefix}`, parts.year, notifyKeyup);
  }

  private async fillPart(selector: string, value: string, notifyKeyup: boolean) {
    const field = this.page.locator(selector);
    await field.fill(value);
    if (notifyKeyup) {
      await field.press('End');
    }
  }

  feeField() {
    return this.page.getByLabel('How much is the court or tribunal fee?');
  }

  errorSummary() {
    return this.page.getByRole('alert');
  }

  async fillCourtDetails(fee: string, received: DateParts, formName: string) {
    await this.fillDate('date_received', received, true);
    await this.feeField().fill(fee);
    await this.page.getByRole('group', { name: 'Select jurisdiction' }).getByRole('radio').first().check();
    this.lastJurisdiction = await this.firstJurisdictionName();
    await this.page.getByLabel('Form number').fill(formName);
  }

  async clearFee() {
    await this.feeField().fill('');
  }

  async fillRefund(caseNumber: string, feePaid: DateParts) {
    await this.page.locator('#online_application_case_number').fill(caseNumber);
    await this.fillDate('date_fee_paid', feePaid);
  }

  discretionApplied() {
    return this.page.locator('#online_application_discretion_applied_true');
  }

  async discretionVisible() {
    return this.page.getByRole('radio', { name: 'Yes', exact: true }).isVisible();
  }

  async chooseDiscretionNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async chooseDiscretionYes(managerName?: string, reason?: string) {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    const manager = this.page.getByLabel('Delivery Manager name');
    if (managerName !== undefined && (await manager.isVisible())) {
      await manager.fill(managerName);
    }
    const reasonField = this.page.getByLabel(/Discretion reasons?/);
    if (reason !== undefined && (await reasonField.isVisible())) {
      await reasonField.fill(reason);
    }
  }

  async markEmergency(reason: string) {
    await this.page.getByRole('checkbox', { name: /emergency/i }).check();
    const reasonField = this.page.getByLabel(/Reason for emergency|Emergency reason/);
    await reasonField.waitFor({ state: 'visible' });
    await reasonField.fill(reason);
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }
}
