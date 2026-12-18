import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { publicUrl } from '@support/publicUrl';

export abstract class PublicPage extends BasePage {
  override async goto(options?: Parameters<Page['goto']>[1]) {
    if (typeof this.path !== 'string') {
      throw new Error(
        `Cannot goto() ${this.constructor.name}: its path (${this.path}) is dynamic - navigate to it via the UI flow instead.`,
      );
    }
    await this.page.goto(publicUrl(this.path), options);
  }

  async continue() {
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();
  }
}
