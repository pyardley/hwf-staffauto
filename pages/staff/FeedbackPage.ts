import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class FeedbackPage extends BasePage {
  readonly path = '/feedback';

  constructor(page: Page) {
    super(page);
  }

  async submit(experience: string, ideas: string) {
    await this.page.getByLabel('What is your experience of using the service so far?').fill(experience);
    await this.page.getByLabel('Do you have any ideas for how this service could be improved?').fill(ideas);
    await this.page.getByRole('radio', { name: '5 - very good' }).check();
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.page.getByRole('button', { name: 'Send feedback' }).click();
  }
}
