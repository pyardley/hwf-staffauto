import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class OfficesPage extends BasePage {
  readonly path = '/offices';

  constructor(page: Page) {
    super(page);
  }

  async addNewOffice() {
    await this.page.getByRole('link', { name: 'Add New Office' }).click();
  }

  async fillName(name: string) {
    await this.page.getByLabel('Name of office').fill(name);
  }

  async submit() {
    await this.page.getByRole('button', { name: /Create office|Update office/ }).click();
  }

  jurisdictionsUnavailableNotice() {
    return this.page.getByText(
      "Email helpwithfees@justice.gov.uk to get jurisdictions and business entity codes (BEC) assigned. You'll then be able to select them from this page.",
    );
  }
}
