import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class GuidePage extends BasePage {
  readonly path = '/guide';

  constructor(page: Page) {
    super(page);
  }
}
