import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class ChecklistPage extends PublicPage {
  readonly path = '/checklist';

  constructor(page: Page) {
    super(page);
  }
}
