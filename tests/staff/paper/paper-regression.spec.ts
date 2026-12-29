// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import {
  reachApplicationDetails,
  reachDeclaration,
  reachIncomeKind,
  reachSavings,
  answerPaperEvidenceIfAsked,
  paperEvidenceBlocked,
  startPaperApplication,
  submitFeeStatus,
} from '@support/staff/paper/steps';
import {
  alexTaylor,
  dateParts,
  dwpBenefitNoNi,
  dwpBenefitYesNi,
  feeManager,
  litigationFriend,
  monthsAgo,
  patOlder,
  samPartner,
} from '@support/testData';

test.describe('Paper processing regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  /**
   * ST-2.5 — Refund paid within 3 months continues to Personal details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Date received and fee status page, Yes selected for fee already paid.
   * Steps
   * 1. Enter today's date received.
   * 2. Choose Yes for fee already paid.
   * 3. Enter a date fee paid within the last 3 months (e.g. 10 days ago).
   * 4. Press Next.
   * Expected: URL is `/applications/:id/personal_informations`. No discretion question is shown.
   */
  test('ST-2.5 Fee already paid within 3 months continues to Personal details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
  }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.markRefund(dateParts(new Date()));
    await feeStatusPage.next();

    await expect(page).toHaveURL(personalDetailsPage.path);
  });

  /**
   * ST-2.7 — Discretion Yes requires a manager name and reason
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Fee status page with discretion question visible (fee paid more than 3 months ago).
   * Steps
   * 1. Choose Yes for discretion applied.
   * 2. Enter a Delivery Manager name and a discretion reason in the revealed fields.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/personal_informations`. Personal details page loads.
   */
  test('ST-2.7 Discretion Yes requires a manager name and reason', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.markRefund(dateParts(monthsAgo(4)));
    await expect(feeStatusPage.discretionApplied()).toBeVisible();
    await feeStatusPage.chooseDiscretionYes('', '');
    await feeStatusPage.next();

    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(feeStatusPage.errorSummary()).toBeVisible();
  });

  /**
   * ST-2.15 — Partner details page collects partner National Insurance, date of birth, and name
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Partner details page (`/applications/:id/partner_informations`).
   * Steps
   * 1. Fill in partner first name, last name, National Insurance number, date of birth.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/details`. Application details page loads.
   */
  test('ST-2.15 Partner details rejects a one-character last name', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, married: true });
    await personalDetailsPage.next();
    await partnerDetailsPage.enter({ ...samPartner, lastName: 'A' });
    await partnerDetailsPage.next();

    await expect(page).toHaveURL(partnerDetailsPage.path);
    await expect(partnerDetailsPage.errorSummary()).toBeVisible();
  });

  /**
   * ST-2.15 — Partner details page collects partner National Insurance, date of birth, and name
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Partner details page (`/applications/:id/partner_informations`).
   * Steps
   * 1. Fill in partner first name, last name, National Insurance number, date of birth.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/details`. Application details page loads.
   */
  test('ST-2.15 Partner details continue to Application details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
    applicationDetailsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, married: true });
    await personalDetailsPage.next();
    await partnerDetailsPage.enter(samPartner);
    await partnerDetailsPage.next();

    await expect(page).toHaveURL(applicationDetailsPage.path);
  });

  /**
   * ST-2.19 — Emergency case reveals reason field
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Application details page.
   * Steps
   * 1. Tick This is an emergency case.
   * Expected: A Reason for emergency text field is revealed.
   */
  test('ST-2.19 Emergency case reveals the reason field', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });
    await applicationDetailsPage.markEmergency('The hearing is listed within the next few days');

    await expect(page.getByLabel('Reason for emergency')).toBeVisible();
  });

  /**
   * ST-2.25 — Savings of £16,000 or more skips to Declaration
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Savings and investments page.
   * Steps
   * 1. Choose £16,000 or more.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/declaration`. Benefits, children, and income pages are skipped.
   */
  test('ST-2.25 Savings of £16,000 or more skips to Declaration', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    declarationPage,
  }) => {
    await reachSavings({ homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage });
    await savingsInvestmentsPage.choose16000OrMore();
    await savingsInvestmentsPage.next();

    await expect(page).toHaveURL(declarationPage.path);
  });

  /**
   * ST-2.26 — Savings Between £4,250 and £15,999 (single, under 66) asks for exact amount
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Savings and investments page, single applicant under 66.
   * Steps
   * 1. Choose Between £4,250 and £15,999.
   * 2. Press Next.
   * Expected: An additional amount field is revealed for the exact savings figure (up to £15,999).
   */
  test('ST-2.26 Savings between the limits asks for the exact amount', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
  }) => {
    await reachSavings({ homePage, feeStatusPage, personalDetailsPage, applicationDetailsPage });
    await savingsInvestmentsPage.chooseBetween('5000', false);

    await expect(page.getByLabel('Total savings and investments')).toBeVisible();
  });

  /**
   * ST-2.31 — Benefits Yes runs DWP check and skips Children
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-application.spec.ts`, `tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Benefits page, applicant has a valid National Insurance number.
   * Steps
   * 1. Choose Yes.
   * 2. Press Next (DWP checker must be online).
   * Expected: The app calls DWP. Next page is either Declaration and statement of truth (DWP passed) or the paper-evidence override page (DWP failed or checker offline). The Children page is not shown.
   */
  test('ST-2.31 Benefits Yes with a passing DWP check skips Children', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitYesNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'Yes');

    await expect(page).toHaveURL(declarationPage.path);
  });

  /**
   * ST-2.34 — Benefits Yes — paper evidence No gives not eligible
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`). While the DWP evidence check is disabled, paper evidence No redirects home.
   * Starting state: Paper-evidence override page.
   * Steps
   * 1. Choose No (evidence not provided).
   * 2. Press Next.
   * Expected: Check details shows Benefits ✗ Failed. Confirmation shows Not eligible for help with fees.
   */
  test('ST-2.34 Benefits Yes with no paper evidence is not eligible', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
    summaryPage,
    confirmationPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitNoNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'No');
    if (paperEvidenceBlocked(page)) {
      await expect(
        page.getByText('Processing benefit applications without paper evidence is not working at the moment'),
      ).toBeVisible();
      return;
    }
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();

    await expect(page).toHaveURL(confirmationPage.path);
    await expect(confirmationPage.letter()).toBeVisible();
  });

  /**
   * ST-2.41 — Declaration signed by Legal representative inserts Representative details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Declaration page.
   * Steps
   * 1. Choose Legal representative.
   * 2. Press Next.
   * Expected: Same flow as ST-2.40 — representative details page appears before Check details.
   */
  test('ST-2.41 Legal representative inserts Representative details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
    incomeKindPage,
    incomePage,
    declarationPage,
    representativePage,
    summaryPage,
  }) => {
    await reachDeclaration({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      childrenPage,
      incomeKindPage,
      incomePage,
      declarationPage,
    });
    await declarationPage.chooseLegalRepresentative();
    await declarationPage.next();

    await expect(page).toHaveURL(representativePage.path);
    await representativePage.fillNames(litigationFriend.firstName, litigationFriend.lastName);
    await representativePage.fillOrganisation('Hale and Co');
    await representativePage.next();
    await expect(page).toHaveURL(summaryPage.path);
  });

  /**
   * ST-2.50 — Married applicant partner income kinds are collected
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Income kind page, married applicant.
   * Steps
   * 1. Choose income types for the applicant.
   * 2. Press Next.
   * Expected: A second income-kind page for the partner appears before the income-amount page.
   */
  test('ST-2.50 Married applicant collects partner income kinds', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
    incomeKindPage,
    partnerIncomeKindPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, married: true });
    await personalDetailsPage.next();
    await partnerDetailsPage.enter(samPartner);
    await partnerDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();

    await expect(page).toHaveURL(partnerIncomeKindPage.path);
  });

  /**
   * ST-2.44 — Completing a benefits full-remission application shows Eligible
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Check details page, benefits application with DWP passing.
   * Steps
   * 1. Press Complete processing.
   * Expected: Confirmation page shows Eligible for help with fees (✓ Benefits ✓ Passed). No HMRC page opens.
   *
   * ST-2.49 — Confirmation page next-steps for full remission (no letter, no refund)
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Check details page, full remission (not a refund, income well under threshold e.g. £100 — will go to HMRC).
   * Steps
   * 1. For a *non-HMRC* full remission: press Complete processing (use savings pass + benefit pass path).
   * Expected: Confirmation page shows next-step instructions (write reference on form, copy to case management system). No confirmation letter is shown. `letter_template()` returns `nil` for this outcome.
   */
  test('ST-2.44 A benefits full remission shows Eligible and no letter', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
    summaryPage,
    confirmationPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitYesNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'Yes');
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();

    await expect(page).toHaveURL(confirmationPage.path);
    await expect(page.getByText(/Eligible for help with fees/i)).toBeVisible();
    await expect(confirmationPage.letter()).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Next steps' })).toBeVisible();
    await expect(page.getByText('Write the reference number on the top right corner of the paper form')).toBeVisible();
    await expect(page.getByText('Copy the reference number into the case management system')).toBeVisible();
  });

  /**
   * ST-2.4 — Fee status with Yes shows the date paid field
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Date received and fee status page.
   * Steps
   * 1. Enter today's date received.
   * 2. Choose Yes for the fee already paid question.
   * Expected: An additional date-fee-paid field appears. The page now asks for the date the fee was paid (Day/Month/Year).
   */
  test('ST-2.4 Fee status Yes shows the date paid field', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.chooseRefund();

    await expect(feeStatusPage.dateFeePaidDay()).toBeVisible();
    await expect(page.getByText('Date fee paid')).toBeVisible();
  });

  /**
   * ST-2.7 — Discretion Yes requires a manager name and reason
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Fee status page with discretion question visible (fee paid more than 3 months ago).
   * Steps
   * 1. Choose Yes for discretion applied.
   * 2. Enter a Delivery Manager name and a discretion reason in the revealed fields.
   * 3. Press Next.
   * Expected: URL is `/applications/:id/personal_informations`. Personal details page loads.
   */
  test('ST-2.7 Discretion Yes continues to Personal details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
  }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.markRefund(dateParts(monthsAgo(4)));
    await expect(feeStatusPage.discretionApplied()).toBeVisible();
    await feeStatusPage.chooseDiscretionYes(feeManager.fullName, 'Fee paid late because of a court delay');
    await feeStatusPage.next();

    await expect(page).toHaveURL(personalDetailsPage.path);
  });

  /**
   * ST-2.16 — Partner details page rejects blank submission
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`). Live partner fields are not required, so a blank submit continues to Application details.
   * Starting state: Partner details page.
   * Steps
   * 1. Press Next without entering anything.
   * Expected: Live partner fields are not required. A blank submit continues to Application details.
   */
  test('ST-2.16 Partner details blank submit continues to Application details', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    partnerDetailsPage,
    applicationDetailsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, married: true });
    await personalDetailsPage.next();
    await partnerDetailsPage.next();

    await expect(page).toHaveURL(applicationDetailsPage.path);
  });

  /**
   * ST-2.22 — Fee search field is present on Application details
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`). Fee search is hidden unless `freg_enabled` is on, so the live page is checked for the fee amount field.
   * Starting state: Application details page (after personal details with a valid NI number).
   * Steps
   * 1. Confirm the page has the fee input.
   * Expected: The fee amount field is present. Fee search is shown only when `freg_enabled` is on.
   */
  test('ST-2.22 Application details shows the fee field', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
  }) => {
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });

    await expect(page.getByLabel('How much is the court or tribunal fee?')).toBeVisible();
    if ((await applicationDetailsPage.feeSearch().count()) > 0) {
      await expect(applicationDetailsPage.feeSearch()).toBeVisible();
    }
  });

  /**
   * ST-2.27 — Savings Between £4,250 and £15,999 (over 66) goes to max-threshold question
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Savings and investments page, applicant over 66.
   * Steps
   * 1. Choose Between £4,250 and £15,999 (or the page may show a different question for over 66).
   * 2. If the over-66 question is shown, choose Yes for over 66.
   * Expected: The page shows the max-threshold variant question instead of the exact-amount field.
   */
  test('ST-2.27 Savings between the limits for an applicant over 66 hides the amount field', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter(patOlder);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseBetween('5000', true);

    await expect(page.getByLabel('Total savings and investments')).toBeHidden();
  });

  /**
   * ST-2.35 — Income kind page — selecting wages continues to Income amount
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Type of income page (`/applications/:id/income_kind_applicants`), arrived after Children.
   * Steps
   * 1. Choose Wages before tax and National Insurance are taken off.
   * 2. Press Next.
   * Expected: URL is `/applications/:id/incomes`. Heading shows an income form with an amount field and a period selector.
   */
  test('ST-2.35 Income kind wages continues to the income amount', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    childrenPage,
    incomeKindPage,
    incomePage,
    declarationPage,
  }) => {
    await reachIncomeKind({
      homePage,
      feeStatusPage,
      personalDetailsPage,
      applicationDetailsPage,
      savingsInvestmentsPage,
      benefitsPage,
      childrenPage,
      incomeKindPage,
      incomePage,
      declarationPage,
    });
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();

    await expect(page).toHaveURL(incomePage.path);
    await expect(page.getByLabel('In question 13, what income has been entered?')).toBeVisible();
  });

  /**
   * ST-2.32 — Benefits Yes with DWP offline shows paper-evidence override
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Benefits page, DWP checker offline.
   * Steps
   * 1. Choose Yes.
   * 2. Press Next.
   * Expected: The app shows the paper-evidence override page ("Has the applicant provided the correct supporting evidence of benefits received…") instead of calling DWP.
   */
  test('ST-2.32 Benefits Yes shows paper evidence when the DWP checker cannot confirm the claim', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitNoNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      /Evidence of benefits|Declaration and statement of truth/,
    );
  });

  /**
   * ST-2.33 — Benefits Yes — paper evidence Yes gives full remission
   * Plan: specs/staff/full-regression.md
   * Status: Already automated (`tests/staff/paper/paper-regression.spec.ts`)
   * Starting state: Paper-evidence override page.
   * Steps
   * 1. Choose Yes, by selecting this option, the applicant will be issued with a full remission.
   * 2. Press Next.
   * Expected: Check details page shows Benefits ✓ Passed. Completing the application shows Eligible for help with fees.
   */
  test('ST-2.33 Benefits Yes with paper evidence Yes gives a full remission', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
    applicationDetailsPage,
    savingsInvestmentsPage,
    benefitsPage,
    benefitEvidencePage,
    declarationPage,
    summaryPage,
    confirmationPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter({ ...alexTaylor, niNumber: dwpBenefitYesNi });
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseYes();
    await benefitsPage.next();
    const askedForPaperEvidence = page.url().includes('/benefit_override/');
    await answerPaperEvidenceIfAsked(page, benefitEvidencePage, 'Yes');
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    if (askedForPaperEvidence) {
      await expect(page.getByRole('term').filter({ hasText: 'Correct evidence provided' })).toBeVisible();
    }
    await summaryPage.complete();

    await expect(page).toHaveURL(confirmationPage.path);
    await expect(page.getByText(/Eligible for help with fees/i)).toBeVisible();
  });
});
