import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class EvidenceCheckPage extends BasePage {
  readonly path = /\/evidence(?:_checks)?\/\d+/;

  constructor(page: Page) {
    super(page);
  }

  // A part outcome is sent for an income check before the letter. The dump for
  // this journey used paper evidence, so an HMRC check is switched to paper.
  async confirmPaperIncome(income: string) {
    await this.page.waitForURL(/\/evidence(?:_checks)?\/\d+/, { timeout: 30_000 });
    if (this.page.url().includes('/hmrc/new')) {
      await this.page.getByText('Do not select this application for HMRC income checking').click();
      await this.page.locator('details').getByRole('button', { name: 'Next' }).click();
      await this.page.waitForURL(/\/evidence_checks\/\d+(?:\/|$)/, { timeout: 30_000 });
    }
    const evidenceId = this.page.url().match(/\/evidence(?:_checks)?\/(\d+)/)?.[1];
    if (!evidenceId) {
      throw new Error(`No evidence check id in ${this.page.url()}`);
    }
    await this.page.goto(`/evidence/${evidenceId}`);
    await this.page.getByRole('link', { name: 'Start now' }).click();
    await this.chooseCorrect();
    await this.page.getByRole('button', { name: 'Next' }).click();
    await this.page.getByLabel('Total monthly income from evidence').fill(income);
    await this.page.getByRole('button', { name: 'Next' }).click();
    await this.page.getByRole('link', { name: 'Next' }).click();
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  async openAccuracy() {
    await this.page.waitForURL(/\/evidence(?:_checks)?\/\d+/, { timeout: 30_000 });
    if (this.page.url().includes('/hmrc/new')) {
      await this.page.getByText('Do not select this application for HMRC income checking').click();
      await this.page.locator('details').getByRole('button', { name: 'Next' }).click();
      await this.page.waitForURL(/\/evidence_checks\/\d+(?:\/|$)/, { timeout: 30_000 });
    }
    const evidenceId = this.page.url().match(/\/evidence(?:_checks)?\/(\d+)/)?.[1];
    if (!evidenceId) {
      throw new Error(`No evidence check id in ${this.page.url()}`);
    }
    await this.page.goto(`/evidence/${evidenceId}`);
    await this.page.getByRole('link', { name: 'Start now' }).click();
  }

  async chooseCorrect() {
    await this.page.getByRole('radio', {
      name: 'Yes, the evidence is for the correct applicant and covers the correct time period',
    }).check();
  }

  async chooseIncorrect() {
    await this.page.getByRole('radio', {
      name: 'No, there is a problem with the evidence and it needs to be returned',
    }).check();
  }

  async next() {
    await this.page.getByRole('button', { name: 'Next' }).click();
  }

  async fillIncome(income: string) {
    await this.page.getByLabel('Total monthly income from evidence').fill(income);
  }

  requestLetter() {
    return this.page.locator('.confirmation-letter');
  }

  async openEvidenceRequestLetter() {
    await this.skipHmrcIfNeeded();
    const evidenceId = this.page.url().match(/\/evidence(?:_checks)?\/(\d+)/)?.[1];
    if (!evidenceId) {
      throw new Error(`No evidence check id in ${this.page.url()}`);
    }
    await this.page.goto(`/evidence_checks/${evidenceId}`);
  }

  async skipHmrcIfNeeded() {
    await this.page.waitForURL(/\/evidence(?:_checks)?\/\d+/, { timeout: 30_000 });
    if (this.page.url().includes('/hmrc/new')) {
      await this.page.getByText('Do not select this application for HMRC income checking').click();
      await this.page.locator('details').getByRole('button', { name: 'Next' }).click();
      await this.page.waitForURL(/\/evidence_checks\/\d+(?:\/|$)/, { timeout: 30_000 });
    }
  }

  async openWaitingEvidence() {
    await this.skipHmrcIfNeeded();
    const evidenceId = this.page.url().match(/\/evidence(?:_checks)?\/(\d+)/)?.[1];
    if (!evidenceId) {
      throw new Error(`No evidence check id in ${this.page.url()}`);
    }
    await this.page.goto(`/evidence/${evidenceId}`);
  }

  async returnIncorrectEvidence() {
    await this.openAccuracy();
    await this.chooseIncorrect();
    await this.page.getByRole('button', { name: 'Next' }).click();
    await this.page.getByRole('checkbox', { name: 'Requested sources not provided' }).check();
    await this.page.getByRole('button', { name: 'Next' }).click();
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  returnLetter() {
    return this.page.locator('.confirmation-letter');
  }

  async returnApplication(reason: string) {
    await this.page.getByText("What to do if evidence hasn't arrived").click();
    await this.page.getByRole('link', { name: 'Return application' }).click();
    await this.page.getByRole('radio', { name: reason }).check();
    await this.page.getByRole('button', { name: 'Next' }).click();
  }

  async completeProcessing() {
    await this.page.getByRole('button', { name: 'Complete processing' }).click();
  }

  async continueFromResult() {
    await this.page.getByRole('link', { name: 'Next' }).click();
  }
}
