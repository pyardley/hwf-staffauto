import { Page } from '@playwright/test';
import { FormPage } from './FormPage';
import { PersonalDetailsInput } from '@support/testData';

export class PersonalDetailsPage extends FormPage {
  readonly path = /\/applications\/\d+\/personal_informations$/;

  constructor(page: Page) {
    super(page);
  }

  private dateOfBirth() {
    return this.page.getByRole('group', { name: 'Date of birth' });
  }

  async enter(details: PersonalDetailsInput) {
    const title = this.page.getByLabel('Title', { exact: true });
    if (details.title && (await title.count()) > 0) {
      await title.fill(details.title);
    }
    await this.page.getByLabel('First and middle names').fill(details.firstName);
    await this.page.getByLabel('Last name', { exact: true }).fill(details.lastName);
    const dob = this.dateOfBirth();
    await dob.getByRole('spinbutton', { name: 'Day' }).fill(details.day);
    await dob.getByRole('spinbutton', { name: 'Month' }).fill(details.month);
    await dob.getByRole('spinbutton', { name: 'Year' }).fill(details.year);
    const postcode = this.page.getByRole('textbox', { name: /Postcode/ });
    if ((await postcode.count()) > 0) {
      await postcode.fill('BS1 4DJ');
    }
    if (details.niNumber) {
      await this.page.getByRole('textbox', { name: /National Insurance number/ }).fill(details.niNumber);
    }
    if (details.hoNumber !== undefined) {
      await this.page.getByRole('textbox', { name: /Home Office reference number/ }).fill(details.hoNumber);
    }
    const status = details.married ? 'Married or living with someone' : 'Single';
    await this.page.getByRole('radio', { name: status }).check();
  }
}
