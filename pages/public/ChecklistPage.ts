import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class ChecklistPage extends PublicPage {
  readonly path = '/checklist';

  constructor(page: Page) {
    super(page);
  }

  async openAccordion(name: string) {
    // The checklist disclosures are GOV.UK details/summary elements.
    await this.page.locator('summary').filter({ hasText: name }).click();
  }
}
