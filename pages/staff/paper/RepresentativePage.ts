import { Page } from '@playwright/test';
import { FormPage } from './FormPage';

export class RepresentativePage extends FormPage {
  readonly path = /\/applications\/\d+\/representative$/;

  constructor(page: Page) {
    super(page);
  }

  async fillNames(firstName: string, lastName: string) {
    await this.page.getByLabel('First name', { exact: true }).fill(firstName);
    await this.page.getByLabel('Last name', { exact: true }).fill(lastName);
  }

  async fillOrganisation(organisation: string) {
    await this.page.getByLabel('Organisation name').fill(organisation);
  }
}
