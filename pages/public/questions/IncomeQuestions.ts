import { publicIncomeKindLabel } from '@support/incomeKinds';
import { ApplicantQuestions } from './ApplicantQuestions';

export class IncomeQuestions extends ApplicantQuestions {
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

  async chooseChildrenCount(count: number) {
    await this.page.locator('#dependent_children_number').selectOption(String(count));
    if (count > 0) {
      await this.page.locator('select[name="dependent[children_bands][]"]').first().waitFor({ state: 'visible' });
    }
  }

  async chooseChildBenefit() {
    await this.page.locator('#income_kind_applicant_child_benefit').check();
  }
}
