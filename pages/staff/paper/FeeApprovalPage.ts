import { Page } from '@playwright/test';
import { BasePage } from '../../BasePage';

export class FeeApprovalPage extends BasePage {
  readonly path = /\/applications\/\d+\/approve$/;

  constructor(page: Page) {
    super(page);
  }
}
