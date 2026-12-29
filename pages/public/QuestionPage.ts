import { DateParts } from '@support/testData';
import { IncomeQuestions } from './questions/IncomeQuestions';

export class QuestionPage extends IncomeQuestions {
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
}
