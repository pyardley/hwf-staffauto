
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

  // ST-2.5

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

  // ST-2.7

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

  // ST-2.15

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

  // ST-2.15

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

  // ST-2.19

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

  // ST-2.25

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

  // ST-2.26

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

  // ST-2.31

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

  // ST-2.34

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
      test.skip(true, 'DWP evidence check is disabled, so paper evidence No cannot be processed');
    }
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();

    await expect(page).toHaveURL(confirmationPage.path);
    await expect(confirmationPage.letter()).toBeVisible();
  });

  // ST-2.41

  // ST-2.40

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

  // ST-2.50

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

  // ST-2.44

  // ST-2.49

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

  // ST-2.4

  test('ST-2.4 Fee status Yes shows the date paid field', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.chooseRefund();

    await expect(feeStatusPage.dateFeePaidDay()).toBeVisible();
    await expect(page.getByText('Date fee paid')).toBeVisible();
  });

  // ST-2.7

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

  // ST-2.16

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

  // ST-2.22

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

  // ST-2.27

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

  // ST-2.35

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

  // ST-2.32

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

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Evidence of benefits');
  });

  // ST-2.33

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

  test('A decision override grants help with fees and shows next steps with no letter', async ({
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
    summaryPage,
    confirmationPage,
  }) => {
    await submitFeeStatus({ homePage, feeStatusPage });
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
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
    await incomePage.fillLastMonth('5000');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await summaryPage.complete();

    await expect(page).toHaveURL(confirmationPage.path);
    await page.getByText('Grant help with fees').click();
    await page.getByRole('radio', { name: "You've received paper evidence that the applicant is receiving benefits" }).check();
    await page.getByRole('button', { name: 'Update application' }).click();
    await expect(page.getByRole('heading', { name: 'Next steps' })).toBeVisible();
    await expect(confirmationPage.letter()).toHaveCount(0);
  });
});
