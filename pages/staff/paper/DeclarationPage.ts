import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class DeclarationPage extends FormPage {
  readonly path = /\/applications\/\d+\/declaration$/;

  constructor(page: Page) {
    super(page);
  }

  async open(applicationId: string) {
    await this.page.goto(`/applications/${applicationId}/declaration`);
  }

  async chooseApplicant() {
    await this.page.getByRole('radio', { name: 'Applicant', exact: true }).check();
  }

  async chooseLitigationFriend() {
    await this.page.getByRole('radio', { name: 'Litigation friend' }).check();
  }

  async chooseLegalRepresentative() {
    await this.page.getByRole('radio', { name: 'Legal representative' }).check();
  }

  // The paper form labels this option "Litigation friend".
  async chooseFriend() {
    await this.chooseLitigationFriend();
  }
}
