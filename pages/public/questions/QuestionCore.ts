import { Page } from '@playwright/test';
import { PublicPage } from '../PublicPage';

export class QuestionCore extends PublicPage {
  readonly path = /\/applications\/[^/]+\/questions\//;

  constructor(page: Page) {
    super(page);
  }

  protected async fillNumber(selector: string, value: string) {
    await this.page.locator(selector).fill(value);
  }

  override async continue() {
    const before = this.page.url();
    // A second invalid submit on the same question already has an alert. Stamp
    // the current document so the wait ends only after this submit re-renders.
    await this.page.evaluate(() => {
      (window as unknown as { __hwfContinueStamp?: number }).__hwfContinueStamp = 1;
    });
    await this.page.locator('#continue-button').click({ noWaitAfter: true });
    // Question pages share scripts with the rest of the service, and the load
    // event can sit open after the document has arrived. The next page is ready
    // once its address changes, or this document is replaced.
    await this.page.waitForFunction(
      (previous) =>
        window.location.href !== previous ||
        (window as unknown as { __hwfContinueStamp?: number }).__hwfContinueStamp !== 1,
      before,
    );
  }

  async back() {
    await this.page.getByRole('link', { name: 'Go to previous page' }).click();
  }

  async enterAddress(street: string, town: string, postcode: string) {
    const streetField = this.page.getByLabel('House number and street');
    if (!(await streetField.isVisible())) {
      const manual = this.page.getByRole('button', { name: 'Enter address manually' }).or(
        this.page.getByRole('link', { name: 'Enter address manually' }),
      );
      if (await manual.isVisible()) {
        await manual.click();
      }
    }
    await streetField.fill(street);
    await this.page.getByLabel('Town or City').fill(town);
    await this.page.getByLabel('Postcode').fill(postcode);
    await this.continue();
  }

  async fillAddress(street: string, town: string, postcode: string) {
    const streetField = this.page.getByLabel('House number and street');
    if (!(await streetField.isVisible())) {
      const manual = this.page.getByRole('button', { name: 'Enter address manually' }).or(
        this.page.getByRole('link', { name: 'Enter address manually' }),
      );
      if (await manual.isVisible()) {
        await manual.click();
      }
    }
    await streetField.fill(street);
    await this.page.getByLabel('Town or City').fill(town);
    await this.page.getByLabel('Postcode').fill(postcode);
  }
}
