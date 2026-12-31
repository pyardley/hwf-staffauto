import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';
import { changeLinkName, summaryListValue } from '@support/summaryList';

export class SummaryPage extends PublicPage {
  readonly path = /\/applications\/[^/]+\/summary(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  async signAsApplicantOrFriend() {
    await this.page.getByRole('checkbox', { name: 'I am the applicant or litigation friend completing this application.' }).check();
  }

  async sign() {
    const legalRepresentative = this.page.getByRole('checkbox', {
      name: 'I am the legal representative completing this application.',
    });
    if (await legalRepresentative.isVisible()) {
      await legalRepresentative.check();
      return;
    }
    await this.signAsApplicantOrFriend();
  }

  async submit() {
    await this.page.getByRole('button', { name: 'Get a reference number and continue' }).click();
  }

  valueFor(label: string) {
    return summaryListValue(this.page, label);
  }

  changeLink(question: string) {
    return this.page.getByRole('link', { name: changeLinkName(question) });
  }

  async change(question: string) {
    await this.changeLink(question).click();
  }
}
