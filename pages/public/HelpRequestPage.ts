import { Page } from '@playwright/test';
import { PublicPage } from './PublicPage';

export class HelpRequestPage extends PublicPage {
  readonly path = '/ask-for-help';

  constructor(page: Page) {
    super(page);
  }

  async fill(name: string, email: string, description: string) {
    await this.page.getByLabel('Name').fill(name);
    await this.page.getByLabel('Email address').fill(email);
    await this.page.getByLabel("Describe what you'd like to talk about").fill(description);
  }
}
