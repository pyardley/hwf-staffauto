import { test, expect } from '@fixtures/fixtures';
import { runLetterScenarios, scenarioOutputPath } from '@support/staff/paper/letterScenarios';

test.describe('Letter templates', { tag: '@e2e' }, () => {
  /**
   * ST-7.8 — Letter template CSV runner — savings reject (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `SAV-16000`)
   * Starting state: Letter runner test, paper channel.
   * Steps *(executed by the letter runner)*
   * 1. Run a paper application with savings £16,000 or more, not a refund, applicant signed.
   * Expected: Letter template regex matches `new_letters.reject.reject_over_savings_non_rep_html`. Result is Pass.
   *
   * ST-7.9 — Letter template CSV runner — savings reject (representative)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `SAV-16000-REP`)
   * Starting state: Letter runner test, paper channel.
   * Expected: Template `new_letters.reject.reject_over_savings_html`. Result Pass.
   *
   * ST-7.10 — Letter template CSV runner — income reject (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — scenario `INC-5000`)
   * Expected: Template `new_letters.reject.reject_over_income_no_rep_html`.
   *
   * ST-7.11 — Letter template CSV runner — income reject refund (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts`)
   * Expected: Template `new_letters.refund.not_eligible_non_rep_html`.
   *
   * ST-7.12 — Letter template CSV runner — part payment (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts`)
   * Expected: Template `new_letters.part-payment.send_part_payment_non_rep_html`.
   *
   * ST-7.13 — Letter template CSV runner — full refund (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts`)
   * Expected: Template `new_letters.refund.full_html`.
   *
   * ST-7.14 — Letter template CSV runner — evidence incorrect (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts`)
   * Expected: Template `new_letters.evidence.evidence_incorrect_non_rep_html`.
   *
   * ST-7.15 — Letter template CSV runner — failed benefit check, not a refund (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO`). While the DWP evidence check is disabled, this row fails.
   * Expected: Template `new_letters.reject.dwp_reject_no_benefits_html`.
   *
   * ST-7.16 — Letter template CSV runner — failed benefit check, refund (applicant)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REF`). While the DWP evidence check is disabled, this row fails.
   * Expected: Template `new_letters.reject.dwp_reject_no_benefits_refund_html`.
   *
   * ST-7.17 — Letter template CSV runner — failed benefit check, not a refund (representative)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REP`). While the DWP evidence check is disabled, this row fails.
   * Expected: Template `new_letters.reject.dwp_reject_no_benefits_representation_html`.
   *
   * ST-7.18 — Letter template CSV runner — failed benefit check, refund (representative)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `BEN-NO-REF-REP`). While the DWP evidence check is disabled, this row fails.
   * Expected: Template `new_letters.reject.dwp_reject_no_benefits_refund_representation_html`.
   * CSV rows in data/letter-scenarios.csv:
   * - SAV-16000
   * - SAV-16000-REP
   * - SAV-16000-REF
   * - SAV-16000-REF-REP
   * - INC-5000
   * - INC-5000-REP
   * - INC-5000-REF
   * - INC-5000-REF-REP
   * - INC-1700
   * - INC-1700-REP
   * - INC-1700-REF
   * - INC-1700-REF-REP
   * - SAV-16000-ONL
   * - SAV-16000-REP-ONL
   * - SAV-16000-REF-ONL
   * - SAV-16000-REF-REP-ONL
   * - INC-5000-ONL
   * - INC-5000-REP-ONL
   * - INC-5000-REF-ONL
   * - INC-5000-REF-REP-ONL
   * - INC-1700-ONL
   * - INC-1700-REP-ONL
   * - INC-1700-REF-ONL
   * - INC-1700-REF-REP-ONL
   * - SAV-16000-MAR
   * - SAV-16000-MAR-REP
   * - SAV-16000-MAR-ONL
   * - SAV-16000-MAR-REP-ONL
   * - INC-5000-MAR
   * - INC-1000-REF
   * - INC-1000-REF-REP
   * - INC-1000-REF-ONL
   * - INC-1000-REF-REP-ONL
   * - EVD-BAD
   * - EVD-BAD-REP
   * - EVD-BAD-ONL
   * - EVD-BAD-REP-ONL
   * - BEN-NO
   * - BEN-NO-REP
   * - BEN-NO-REF
   * - BEN-NO-REF-REP
   * - BEN-NO-ONL
   * - BEN-NO-REP-ONL
   * - BEN-NO-REF-ONL
   * - BEN-NO-REF-REP-ONL
   *
   * ST-2.45 — Completing a savings-failed application shows Not eligible (savings)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `SAV-16000`)
   * Starting state: Check details page, savings of £16,000 or more.
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows Not eligible for help with fees (savings reject letter).
   *
   * ST-2.46 — Completing an income-failed application shows Not eligible (income reject letter)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-5000`)
   * Starting state: Check details page, income above threshold (e.g. £5,000).
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows the income rejection letter. Letter matches `new_letters.reject.reject_over_income_no_rep_html` for an applicant. Letter matches `new_letters.reject.reject_over_income_html` for a representative.
   *
   * ST-2.47 — Part-remission application shows amount to pay
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-1700`)
   * Starting state: Check details page, income giving a part remission (e.g. £1,700 with fee £628).
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows the part-payment letter with the amount the applicant must pay. Letter matches `new_letters.part-payment.send_part_payment_non_rep_html` for an applicant.
   *
   * ST-2.48 — Full-refund application shows refund amount
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/letter-templates.spec.ts` — `INC-1000-REF`)
   * Starting state: Check details page, refund with income under threshold (e.g. £1,000, fee £628).
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows the full-refund letter. Letter matches `new_letters.refund.full_html` for an applicant.
   *
   */
  test('ST-7.8 data-driven scenarios match the confirmation letter', async ({
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
    applicationDetailsPage,
    feeApprovalPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    childrenPage,
    incomeKindPage,
    partnerIncomeKindPage,
    incomePage,
    declarationPage,
    representativePage,
    summaryPage,
    confirmationPage,
    evidenceCheckPage,
    partPaymentPage,
    partPaymentAccuracyPage,
    partPaymentSummaryPage,
    partPaymentConfirmationPage,
    publicHomePage,
    checklistPage,
    questionPage,
    publicSummaryPage,
    publicConfirmationPage,
    onlineApplicationDetailsPage,
    onlineFeeApprovalPage,
    onlineBenefitEvidencePage,
    onlineCheckDetailsPage,
    onlineConfirmationPage,
  }) => {
    const results = await runLetterScenarios({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      partnerDetailsPage,
      applicationDetailsPage,
      feeApprovalPage,
      savingsInvestmentsPage,
      benefitsPage,
      benefitEvidencePage,
      childrenPage,
      incomeKindPage,
      partnerIncomeKindPage,
      incomePage,
      declarationPage,
      representativePage,
      summaryPage,
      confirmationPage,
      evidenceCheckPage,
      partPaymentPage,
      partPaymentAccuracyPage,
      partPaymentSummaryPage,
      partPaymentConfirmationPage,
      publicHomePage,
      checklistPage,
      questionPage,
      publicSummaryPage,
      publicConfirmationPage,
      onlineApplicationDetailsPage,
      onlineFeeApprovalPage,
      onlineBenefitEvidencePage,
      onlineCheckDetailsPage,
      onlineConfirmationPage,
    });
    const failed = results.filter((result) => result.status === 'Fail');
    expect(failed, `See ${scenarioOutputPath}`).toEqual([]);
  });
});
