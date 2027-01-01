import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class WarningPage extends BasePage {
  readonly path: string;

  constructor(
    page: Page,
    path: '/dwp_warnings/edit' | '/hmrc_warnings/edit',
  ) {
    super(page);
    this.path = path;
  }

  async selectedState() {
    const checked = this.page.getByRole('radio', { checked: true });
    const id = await checked.getAttribute('id');
    if (id?.endsWith('_offline')) {
      return 'offline' as const;
    }
    if (id?.endsWith('_online')) {
      return 'online' as const;
    }
    return 'default_checker' as const;
  }

  async chooseState(state: 'offline' | 'online' | 'default_checker') {
    const labels = {
      offline: /check is down message/,
      online: /check is working message/,
      default_checker: /Use the default/,
    };
    await this.page.getByRole('radio', { name: labels[state] }).check();
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save changes' }).click();
  }
}
