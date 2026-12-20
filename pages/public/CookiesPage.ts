import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class CookiesPage extends PublicPage {
  readonly path = '/cookies';

  constructor(page: Page) {
    super(page);
  }

  async save(accept: boolean) {
    await this.page.getByRole('radio', { name: accept ? 'Yes' : 'No', exact: true }).check();
    await this.page.getByRole('button', { name: 'Save cookie settings' }).click();
  }
}
