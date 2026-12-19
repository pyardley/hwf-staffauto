import { Page } from '@playwright/test';
import { DateParts } from '@support/testData';
import { PublicPage } from './PublicPage';

export class QuestionPage extends PublicPage {
  readonly path = /\/applications\/[^/]+\/questions\//;

  constructor(page: Page) {
    super(page);
  }

  private async fillNumber(selector: string, value: string) {
    await this.page.locator(selector).fill(value);
  }

  async answerFeeNotPaid() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerFeePaidToday(parts: DateParts) {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.locator('#fee_day_date_paid').waitFor({ state: 'visible' });
    await this.fillNumber('#fee_day_date_paid', parts.day);
    await this.fillNumber('#fee_month_date_paid', parts.month);
    await this.fillNumber('#fee_year_date_paid', parts.year);
    await this.continue();
  }

  async answerNoForm() {
    await this.page.getByRole('checkbox', { name: /don.?t have a form/i }).check();
    await this.continue();
  }

  async answerNotApplyingOnBehalf() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerApplyingOnBehalf() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.continue();
  }

  async chooseLitigationFriend() {
    await this.page.getByRole('radio', { name: 'Litigation friend' }).check();
    await this.continue();
  }

  async enterLitigationFriend(
    firstName: string,
    lastName: string,
    address: { street: string; town: string; postcode: string },
  ) {
    await this.page.getByLabel('First name').fill(firstName);
    await this.page.getByLabel('Last name').fill(lastName);
    await this.enterAddress(address.street, address.town, address.postcode);
  }

  async answerOver16() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.continue();
  }

  async answerNationalInsurance(number: string) {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    const field = this.page.getByRole('textbox', { name: 'National Insurance number' });
    await field.waitFor({ state: 'visible' });
    await field.fill(number);
    await this.continue();
  }

  async answerSingle() {
    await this.page.getByRole('radio', { name: 'Single' }).check();
    await this.continue();
  }

  async answerSavings(choice: 'under-4250' | 'over-16000') {
    const name = choice === 'under-4250' ? 'Less than £4,250' : '£16,000 or more';
    await this.page.getByRole('radio', { name }).check();
    await this.continue();
  }

  async answerBenefitsNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  override async continue() {
    const before = this.page.url();
    await this.page.locator('#continue-button').click({ noWaitAfter: true });
    // Question pages share scripts with the rest of the service, and the load
    // event can sit open after the document has arrived. The next page is ready
    // once its address changes, or this page is re-rendered with an error.
    await this.page.waitForFunction(
      (previous) => window.location.href !== previous || document.querySelector('[role="alert"]') !== null,
      before,
    );
  }

  async answerNoChildren() {
    await this.page.locator('#dependent_children_number').selectOption('0');
    await this.continue();
  }

  async answerWages() {
    await this.page.getByRole('checkbox', { name: 'Wages before tax and National Insurance are taken off' }).check();
    await this.continue();
  }

  async answerMonthlyIncome(amount: string) {
    await this.page.locator('#income_period_amount').fill(amount);
    await this.page.getByRole('radio', { name: 'This is for the last calendar month' }).check();
    await this.continue();
  }

  async answerProbateNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerNoCaseNumber() {
    // The "No" label is not tied to the radio's accessible name.
    await this.page.locator('#claim_default_number_false').check();
    await this.continue();
  }

  async answerDateOfBirth(parts: DateParts) {
    await this.fillNumber('#dob_day', parts.day);
    await this.fillNumber('#dob_month', parts.month);
    await this.fillNumber('#dob_year', parts.year);
    await this.continue();
  }

  async answerName(firstName: string, lastName: string) {
    await this.page.getByLabel('First name').fill(firstName);
    await this.page.getByLabel('Last name').fill(lastName);
    await this.continue();
  }

  async enterAddress(street: string, town: string, postcode: string) {
    const streetField = this.page.getByLabel('House number and street');
    if (!(await streetField.isVisible())) {
      const manual = this.page.getByRole('button', { name: 'Enter address manually' }).or(this.page.getByRole('link', { name: 'Enter address manually' }));
      if (await manual.isVisible()) {
        await manual.click();
      }
    }
    await streetField.fill(street);
    await this.page.getByLabel('Town or City').fill(town);
    await this.page.getByLabel('Postcode').fill(postcode);
    await this.continue();
  }

  async answerEmail(email: string) {
    await this.page.getByRole('textbox', { name: /Email address/ }).fill(email);
    await this.continue();
  }

  async answerOnlineService() {
    await this.page.locator('label[for="apply_type_applying_method_online"]').click();
    await this.continue();
  }
}
