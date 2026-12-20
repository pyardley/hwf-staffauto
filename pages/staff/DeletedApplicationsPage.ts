import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class DeletedApplicationsPage extends BasePage {
  readonly path = '/deleted_applications';

  constructor(page: Page) {
    super(page);
  }
}
