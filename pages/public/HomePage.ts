import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class HomePage extends PublicPage {
  readonly path = '/';

  constructor(page: Page) {
    super(page);
  }

  async dismissCookies() {
    const reject = this.page.getByRole('button', { name: 'Reject analytics cookies' });
    if (await reject.isVisible()) {
      await reject.click();
    }
    // "Hide this message" calls location.reload(), which loads the page again.
    // The confirmation banner sits above the content, so Start now stays usable.
  }

  async acceptCookies() {
    const accept = this.page.getByRole('button', { name: 'Accept analytics cookies' });
    if (await accept.isVisible()) {
      await accept.click();
    }
  }

  async start() {
    await this.goto();
    await this.dismissCookies();
    await this.page.getByRole('button', { name: 'Start now' }).click();
  }
}
