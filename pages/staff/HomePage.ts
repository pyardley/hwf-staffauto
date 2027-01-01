import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { SignInPage } from './SignInPage';
import { staffCredentials } from '@support/testData';

const staffAuthFile = 'playwright/.auth/staff.json';

export class HomePage extends BasePage {
  readonly path = '/';

  constructor(page: Page) {
    super(page);
  }

  // Devise times the session out an hour after the cookie was issued. Each test
  // reloads the setup cookie, so a long run lands back on sign-in.
  override async goto(options?: Parameters<Page['goto']>[1]) {
    await super.goto(options);
    if (!this.page.url().includes('/users/sign_in')) {
      return;
    }
    const { email, password } = staffCredentials();
    await new SignInPage(this.page).signIn(email, password);
    await this.page.getByRole('button', { name: 'Start now' }).waitFor();
    await this.page.context().storageState({ path: staffAuthFile });
  }

  async startPaperApplication() {
    await this.page.getByRole('button', { name: 'Start now' }).click();
  }

  onlineApplicationSection() {
    return this.page.locator('#process-online-application');
  }

  onlineLookupError() {
    return this.onlineApplicationSection().locator('.govuk-error-message, span.error');
  }

  searchError() {
    return this.page.locator('#new_completed_search .govuk-error-message, #new_completed_search span.error');
  }

  async lookUpOnlineApplication(reference: string) {
    const section = this.onlineApplicationSection();
    await section.getByRole('textbox', { name: 'Reference' }).fill(reference);
    await section.getByRole('button', { name: 'Look up' }).click();
  }

  async searchForApplication(query: string) {
    await this.page.getByRole('textbox', { name: 'Search' }).fill(query);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  lastApplications() {
    return this.page.getByRole('heading', { name: 'Your last applications' });
  }

  async openDraft(applicationId: string) {
    await this.page.getByRole('link', { name: applicationId, exact: true }).click();
  }

  // Last applications lists the reference. Search finds one that has dropped off that list.
  async openApplication(reference: string) {
    const listed = this.page.getByRole('link', { name: reference, exact: true });
    if ((await listed.count()) === 0) {
      await this.searchForApplication(reference);
    }
    await this.page.getByRole('link', { name: reference, exact: true }).click();
  }
}
