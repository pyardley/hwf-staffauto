import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ProcessedApplicationsPage extends BasePage {
  readonly path = '/processed_applications';

  constructor(page: Page) {
    super(page);
  }
}
