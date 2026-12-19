import { Page } from '@playwright/test';
import { FormPage } from './FormPage';
import { partnerIncomeKindLabel } from '@support/incomeKinds';

export class PartnerIncomeKindPage extends FormPage {
  readonly path = /\/applications\/\d+\/income_kind_partners$/;

  constructor(page: Page) {
    super(page);
  }

  async chooseKind(kind: string) {
    await this.page.getByRole('checkbox', { name: partnerIncomeKindLabel(kind) }).check();
  }

  async chooseKinds(kinds: string[]) {
    for (const kind of kinds) {
      await this.chooseKind(kind);
    }
  }

  async chooseWages() {
    await this.chooseKind('wage');
  }
}
