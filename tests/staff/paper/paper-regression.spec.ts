// spec: specs/staff/full-regression.md

import { test, expect } from '@fixtures/fixtures';
import {
  reachApplicationDetails,
  reachDeclaration,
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
  litigationFriend,
  monthsAgo,
  samPartner,
} from '@support/testData';

test.describe('Paper processing regression', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  test('Fee already paid within 3 months continues to Personal details', async ({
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

  test('Discretion Yes requires a manager name and reason', async ({ page, homePage, feeStatusPage }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillReceived(dateParts(new Date()));
    await feeStatusPage.markRefund(dateParts(monthsAgo(4)));
    await expect(feeStatusPage.discretionApplied()).toBeVisible();
    await feeStatusPage.chooseDiscretionYes('', '');
    await feeStatusPage.next();

    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(feeStatusPage.errorSummary()).toBeVisible();
  });

  test('Partner details rejects a one-character last name', async ({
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

  test('Partner details continue to Application details', async ({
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

  test('Emergency case reveals the reason field', async ({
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

  test('Savings of £16,000 or more skips to Declaration', async ({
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

  test('Savings between the limits asks for the exact amount', async ({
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

  test('Benefits Yes with a passing DWP check skips Children', async ({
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

  test('Benefits Yes with no paper evidence is not eligible', async ({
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

  test('Legal representative inserts Representative details', async ({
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

  test('Married applicant collects partner income kinds', async ({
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

  test('A benefits full remission shows Eligible and no letter', async ({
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
  });
});
