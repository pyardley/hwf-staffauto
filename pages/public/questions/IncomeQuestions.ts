import { publicIncomeKindLabel } from '@support/incomeKinds';
import { ApplicantQuestions } from './ApplicantQuestions';

export class IncomeQuestions extends ApplicantQuestions {
  async answerNoChildren() {
    await this.answerChildren(0);
  }

  async answerChildren(count: number, ageBand: 'one' | 'two' | Array<'one' | 'two'> = 'one') {
    await this.page.locator('#dependent_children_number').selectOption(String(count));
    if (count > 0) {
      const bands = this.page.locator('select[name="dependent[children_bands][]"]');
      await bands.first().waitFor({ state: 'visible' });
      const total = await bands.count();
      for (let index = 0; index < total; index++) {
        const band = Array.isArray(ageBand) ? ageBand[index] ?? 'one' : ageBand;
        await bands.nth(index).selectOption(band);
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

  async chooseNoneOfTheAbove() {
    await this.page.locator('#income_kind_applicant_none_of_the_above').check();
  }

  async chooseWagesOnly() {
    await this.page.locator('#income_kind_applicant_wage').check();
  }

  // Public income-kind JavaScript unchecks wages when None of the above is selected.
  // Set wages again without a change event so the server can reject the combination.
  async chooseWagesWithNoneOfTheAbove() {
    await this.chooseWagesOnly();
    await this.chooseNoneOfTheAbove();
    await this.page.locator('#income_kind_applicant_wage').evaluate((box: HTMLInputElement) => {
      box.checked = true;
    });
  }

  async fillIncomeAmount(amount: string) {
    await this.page.locator('#income_period_amount').fill(amount);
  }

  async chooseIncomePeriod(period: 'last-month' | 'average') {
    const name = period === 'average'
      ? 'This is an average for the last three calendar months'
      : 'This is for the last calendar month';
    await this.page.getByRole('radio', { name }).check();
  }
}
