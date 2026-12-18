import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';
import { DateParts } from '@support/testData';

export class ApplicationDetailsPage extends BasePage {
  readonly path = /\/online_applications\/\d+\/edit(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  private async fillDate(prefix: string, parts: DateParts) {
    await this.page.locator(`#online_application_day_${prefix}`).fill(parts.day);
    await this.page.locator(`#online_application_month_${prefix}`).fill(parts.month);
    await this.page.locator(`#online_application_year_${prefix}`).fill(parts.year);
  }

  async fillCourtDetails(fee: string, received: DateParts, formName: string) {
    await this.fillDate('date_received', received);
    await this.page.getByLabel('How much is the court or tribunal fee?').fill(fee);
    await this.page.getByRole('group', { name: 'Select jurisdiction' }).getByRole('radio').first().check();
    await this.page.getByLabel('Form number').fill(formName);
  }

  async fillRefund(caseNumber: string, feePaid: DateParts) {
    await this.page.locator('#online_application_case_number').fill(caseNumber);
    await this.fillDate('date_fee_paid', feePaid);
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }
}
