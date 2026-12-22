import { Page } from '@playwright/test';
import { DateParts } from '@support/testData';
import { publicIncomeKindLabel } from '@support/incomeKinds';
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

  async answerNationalInsurance(number: string) {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    const field = this.page.getByRole('textbox', { name: 'National Insurance number' });
    await field.waitFor({ state: 'visible' });
    await field.fill(number);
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

  async answerPartnerNationalInsurance(number: string) {
    await this.page.locator('#number_input').fill(number);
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

  override async continue() {
    const before = this.page.url();
    // A second invalid submit on the same question already has an alert. Stamp
    // the current document so the wait ends only after this submit re-renders.
    await this.page.evaluate(() => {
      (window as unknown as { __hwfContinueStamp?: number }).__hwfContinueStamp = 1;
    });
    await this.page.locator('#continue-button').click({ noWaitAfter: true });
    // Question pages share scripts with the rest of the service, and the load
    // event can sit open after the document has arrived. The next page is ready
    // once its address changes, or this document is replaced.
    await this.page.waitForFunction(
      (previous) =>
        window.location.href !== previous ||
        (window as unknown as { __hwfContinueStamp?: number }).__hwfContinueStamp !== 1,
      before,
    );
  }

  async answerNoChildren() {
    await this.answerChildren(0);
  }

  async answerChildren(count: number, ageBand: 'one' | 'two' = 'one') {
    await this.page.locator('#dependent_children_number').selectOption(String(count));
    if (count > 0) {
      const bands = this.page.locator('select[name="dependent[children_bands][]"]');
      await bands.first().waitFor({ state: 'visible' });
      const total = await bands.count();
      for (let index = 0; index < total; index++) {
        await bands.nth(index).selectOption(ageBand);
      }
    }
    await this.continue();
  }

  async answerWages() {
    await this.answerIncomeKinds(['wage']);
  }

  async answerIncomeKinds(applicantKinds: string[], partnerKinds: string[] = []) {
    for (const kind of applicantKinds) {
      publicIncomeKindLabel(kind);
      await this.page.locator(`#income_kind_applicant_${kind}`).check();
    }
    for (const kind of partnerKinds) {
      publicIncomeKindLabel(kind);
      await this.page.locator(`#income_kind_partner_${kind}`).check();
    }
    await this.continue();
  }

  async answerMonthlyIncome(amount: string, period: 'last-month' | 'average' = 'last-month') {
    await this.page.locator('#income_period_amount').fill(amount);
    const name = period === 'average'
      ? 'This is an average for the last three calendar months'
      : 'This is for the last calendar month';
    await this.page.getByRole('radio', { name }).check();
    await this.continue();
  }

  async answerProbateNo() {
    await this.page.getByRole('radio', { name: 'No', exact: true }).check();
    await this.continue();
  }

  async answerProbateYes(deceasedName: string, dateOfDeath: DateParts) {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.getByLabel('Name of deceased').fill(deceasedName);
    await this.fillNumber('#probate_day_date_of_death', dateOfDeath.day);
    await this.fillNumber('#probate_month_date_of_death', dateOfDeath.month);
    await this.fillNumber('#probate_year_date_of_death', dateOfDeath.year);
    await this.continue();
  }

  async answerNoCaseNumber() {
    // The "No" label is not tied to the radio's accessible name.
    await this.page.locator('#claim_default_number_false').check();
    await this.continue();
  }

  async answerCaseNumber(identifier: string) {
    await this.page.locator('#claim_default_number_true').check();
    await this.page.locator('#claim_default_identifier').fill(identifier);
    await this.continue();
  }

  async answerDateOfBirth(parts: DateParts, partner?: DateParts) {
    await this.fillNumber('#dob_day', parts.day);
    await this.fillNumber('#dob_month', parts.month);
    await this.fillNumber('#dob_year', parts.year);
    if (partner) {
      await this.fillNumber('#dob_partner_day', partner.day);
      await this.fillNumber('#dob_partner_month', partner.month);
      await this.fillNumber('#dob_partner_year', partner.year);
    }
    await this.continue();
  }

  async answerName(firstName: string, lastName: string, partner?: { firstName: string; lastName: string }) {
    if (partner) {
      // The married name page repeats First name and Last name, and the
      // fieldset around each legend is empty, so the labels are not grouped.
      await this.page.locator('#personal_detail_first_name').fill(firstName);
      await this.page.locator('#personal_detail_last_name').fill(lastName);
      await this.page.locator('#personal_detail_partner_first_name').fill(partner.firstName);
      await this.page.locator('#personal_detail_partner_last_name').fill(partner.lastName);
    } else {
      await this.page.getByLabel('First name').fill(firstName);
      await this.page.getByLabel('Last name').fill(lastName);
    }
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

  async answerPaperService() {
    await this.page.locator('label[for="apply_type_applying_method_paper"]').click();
    await this.continue();
  }

  async answerEmploymentTribunalClaim(claimNumber: string) {
    await this.page.getByRole('textbox', { name: /claim number/i }).fill(claimNumber);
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

  async chooseChildrenCount(count: number) {
    await this.page.locator('#dependent_children_number').selectOption(String(count));
    if (count > 0) {
      await this.page.locator('select[name="dependent[children_bands][]"]').first().waitFor({ state: 'visible' });
    }
  }

  async chooseChildBenefit() {
    await this.page.locator('#income_kind_applicant_child_benefit').check();
  }

  async chooseProbateYes() {
    await this.page.getByRole('radio', { name: 'Yes', exact: true }).check();
    await this.page.getByLabel('Name of deceased').waitFor({ state: 'visible' });
  }

  async fillProbate(deceasedName: string, dateOfDeath: DateParts) {
    await this.page.getByLabel('Name of deceased').fill(deceasedName);
    await this.fillNumber('#probate_day_date_of_death', dateOfDeath.day);
    await this.fillNumber('#probate_month_date_of_death', dateOfDeath.month);
    await this.fillNumber('#probate_year_date_of_death', dateOfDeath.year);
  }

  async chooseClaimYes() {
    await this.page.locator('#claim_default_number_true').check();
    await this.page.locator('#claim_default_identifier').waitFor({ state: 'visible' });
  }

  async fillClaimNumber(identifier: string) {
    await this.page.locator('#claim_default_identifier').fill(identifier);
  }

  async fillDateOfBirth(parts: DateParts, partner?: DateParts) {
    await this.fillNumber('#dob_day', parts.day);
    await this.fillNumber('#dob_month', parts.month);
    await this.fillNumber('#dob_year', parts.year);
    if (partner) {
      await this.fillNumber('#dob_partner_day', partner.day);
      await this.fillNumber('#dob_partner_month', partner.month);
      await this.fillNumber('#dob_partner_year', partner.year);
    }
  }

  async fillName(firstName: string, lastName: string) {
    await this.page.getByLabel('First name').fill(firstName);
    await this.page.getByLabel('Last name').fill(lastName);
  }

  async fillAddress(street: string, town: string, postcode: string) {
    const streetField = this.page.getByLabel('House number and street');
    if (!(await streetField.isVisible())) {
      const manual = this.page.getByRole('button', { name: 'Enter address manually' }).or(
        this.page.getByRole('link', { name: 'Enter address manually' }),
      );
      if (await manual.isVisible()) {
        await manual.click();
      }
    }
    await streetField.fill(street);
    await this.page.getByLabel('Town or City').fill(town);
    await this.page.getByLabel('Postcode').fill(postcode);
  }

  async fillLegalRepresentativeLastName(lastName: string) {
    await this.page.getByLabel('Last name').fill(lastName);
  }
}
