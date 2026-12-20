import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ReportsPage extends BasePage {
  readonly path = '/reports';

  constructor(page: Page) {
    super(page);
  }
}
