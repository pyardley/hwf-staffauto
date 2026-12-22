import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export type StaffRole = 'User' | 'Manager';

export class ChangeStaffDetailsPage extends BasePage {
  readonly path = /\/users\/\d+\/edit(?:\?|$)/;

  constructor(page: Page) {
    super(page);
  }

  nameField() {
    return this.page.getByLabel('Name', { exact: true });
  }

  emailField() {
    return this.page.getByLabel('Email', { exact: true });
  }

  roleRadios() {
    return this.page.getByRole('radio', { name: /^(User|Manager|Admin)$/ });
  }

  officeSelect() {
    return this.page.getByLabel('Office');
  }

  async fillName(name: string) {
    await this.nameField().fill(name);
  }

  async fillEmail(email: string) {
    await this.emailField().fill(email);
  }

  async chooseRole(role: StaffRole) {
    await this.page.getByRole('radio', { name: role, exact: true }).check();
  }

  async chooseOffice(office: string) {
    await this.officeSelect().selectOption({ label: office });
  }

  async save() {
    await this.page.getByRole('button', { name: 'Save changes' }).click();
  }
}
