import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';

export class SignInPage extends BasePage {
  readonly path = '/users/sign_in';

  constructor(page: Page) {
    super(page);
  }

  async signIn(email: string, password: string) {
    await this.page.getByLabel('Email').fill(email);
    await this.page.getByLabel('Password').fill(password);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
  }
}
