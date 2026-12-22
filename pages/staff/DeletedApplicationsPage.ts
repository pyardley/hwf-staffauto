import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DeletedApplicationsPage extends BasePage {
  readonly path = '/deleted_applications';

  constructor(page: Page) {
    super(page);
  }

  async open(reference: string) {
    await this.page.getByRole('link', { name: reference, exact: true }).click();
  }
}
