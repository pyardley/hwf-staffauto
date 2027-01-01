import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class ReportsPage extends BasePage {
  readonly path = '/reports';

  constructor(page: Page) {
    super(page);
  }

  async fillDateRange(from: Date, to: Date) {
    const days = this.page.getByLabel('Day');
    const months = this.page.getByLabel('Month');
    const years = this.page.getByLabel('Year');
    await days.nth(0).fill(String(from.getDate()));
    await months.nth(0).fill(String(from.getMonth() + 1));
    await years.nth(0).fill(String(from.getFullYear()));
    await days.nth(1).fill(String(to.getDate()));
    await months.nth(1).fill(String(to.getMonth() + 1));
    await years.nth(1).fill(String(to.getFullYear()));
  }

  async generateReport() {
    await this.page.getByRole('button', { name: 'Generate report' }).click();
  }

  async generateExtract() {
    await this.page.getByRole('button', { name: 'Generate extract' }).click();
  }
}
