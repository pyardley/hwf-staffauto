import { DateParts } from '@support/testData';
import { QuestionCore } from './QuestionCore';

export class ApplicantQuestions extends QuestionCore {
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

  async answerFormName(formName: string) {
    await this.page.locator('#form_name_identifier').fill(formName);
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

  async chooseLegalRepresentative() {
    await this.page.getByRole('radio', { name: 'Legal representative' }).check();
    await this.continue();
  }

  async enterLegalRepresentative(
    firstName: string,
    lastName: string,
    email: string,
    organisation: string,
    address: { street: string; town: string; postcode: string },
  ) {
    await this.page.getByLabel('First name').fill(firstName);
    await this.page.getByLabel('Last name').fill(lastName);
    await this.page.getByRole('textbox', { name: 'Email address' }).fill(email);
    const organisationField = this.page.getByLabel('Organisation name');
    if (await organisationField.isVisible()) {
      await this.page.getByLabel('Position held at firm').fill('Solicitor');
      await organisationField.fill(organisation);
    }
    await this.enterAddress(address.street, address.town, address.postcode);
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

  async chooseNationalInsuranceYes() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.getByRole('textbox', { name: 'National Insurance number' }).waitFor({ state: 'visible' });
  }

  async fillNationalInsurance(number: string) {
    await this.page.getByRole('textbox', { name: 'National Insurance number' }).fill(number);
  }

  async answerNationalInsurance(number: string) {
    await this.chooseNationalInsuranceYes();
    await this.fillNationalInsurance(number);
    await this.continue();
  }

  async answerNoNationalInsurance() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerHomeOffice(reference: string) {
    await this.page.getByRole('textbox', { name: /Home Office/ }).fill(reference);
    await this.continue();
  }

  async answerUnder16() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerSingle() {
    await this.page.getByRole('radio', { name: 'Single' }).check();
    await this.continue();
  }

  async answerMarried() {
    await this.page.getByRole('radio', { name: 'Married or living with someone' }).check();
    await this.continue();
  }

  async fillPartnerNationalInsurance(number: string) {
    await this.page.locator('#number_input').fill(number);
  }

  async answerPartnerNationalInsurance(number: string) {
    await this.fillPartnerNationalInsurance(number);
    await this.continue();
  }

  async answerPartnerHasNoNationalInsurance() {
    await this.page.getByRole('checkbox', { name: 'My partner does not have a National Insurance number' }).check();
    await this.continue();
  }

  async answerSavings(choice: 'under-4250' | 'between' | 'over-16000') {
    const name = choice === 'under-4250'
      ? 'Less than £4,250'
      : choice === 'between'
        ? 'Between £4,250 and £15,999'
        : '£16,000 or more';
    await this.page.getByRole('radio', { name }).check();
    await this.continue();
  }

  async answerSavingsExtra(amount: string, over66: boolean) {
    await this.page.getByRole('radio', { name: over66 ? 'Yes' : 'No', exact: true }).check();
    if (!over66) {
      await this.page.getByLabel(/How much between £4,250 and £15,999/).fill(amount);
    }
    await this.continue();
  }

  async answerBenefitsNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerBenefitsYes() {
    await this.page.getByRole('radio', { name: /Yes, I am receiving one of the benefits/ }).check();
    await this.continue();
  }

  async chooseFeePaid() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.locator('#fee_day_date_paid').waitFor({ state: 'visible' });
  }

  async fillFeeDate(parts: DateParts) {
    await this.fillNumber('#fee_day_date_paid', parts.day);
    await this.fillNumber('#fee_month_date_paid', parts.month);
    await this.fillNumber('#fee_year_date_paid', parts.year);
  }

  async fillFormName(formName: string) {
    await this.page.locator('#form_name_identifier').fill(formName);
  }

  async chooseSavingsExtraNotOver66() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
  }

  async fillSavingsAmount(amount: string) {
    await this.page.getByLabel(/How much between £4,250 and £15,999/).fill(amount);
  }

  async fillLegalRepresentativeLastName(lastName: string) {
    await this.page.getByLabel('Last name').fill(lastName);
  }

  async fillLegalRepresentativeFirstName(firstName: string) {
    await this.page.getByLabel('First name').fill(firstName);
  }

  async fillLegalRepresentativeEmail(email: string) {
    await this.page.getByRole('textbox', { name: 'Email address' }).fill(email);
  }

  async fillContactEmail(email: string) {
    await this.page.getByRole('textbox', { name: /Email address/ }).fill(email);
  }

  async chooseFeedbackOptIn() {
    await this.page.getByRole('checkbox', { name: /willing to share your experience/ }).check();
  }
}
