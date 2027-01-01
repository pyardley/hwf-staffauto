import { test, expect } from '@fixtures/fixtures';
import {
  applicationId,
  reachApplicationDetails,
  reachIncomeKind,
  startPaperApplication,
  submitFeeStatus,
} from '@support/staff/paper/steps';
import { applicantIncomeKindLabel } from '@support/incomeKinds';
import {
  alexTaylor,
  dateParts,
  govUkLong,
  litigationFriend,
  monthsAgo,
  partPaymentFee,
  partPaymentIncome,
  samPartner,
} from '@support/testData';

const emergencyReason = 'The hearing is listed within the next few days';
const deceasedName = 'Jordan Hale';

test.describe('Paper processing coverage', { tag: '@e2e' }, () => {
  test.describe.configure({ timeout: 600_000 });

  // PAPER-27

  // PAPER-34

  test('PAPER-27 A probate application shows deceased details and Change links', async ({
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
    const died = dateParts(monthsAgo(1));
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.probateCase().check();
    await applicationDetailsPage.next();
    await expect(page).toHaveURL(applicationDetailsPage.path);
    await expect(page.getByRole('link', { name: "The deceased's name should be entered" })).toBeVisible();

    await applicationDetailsPage.markProbate(deceasedName, dateParts(new Date(Date.now() + 86_400_000)));
    await applicationDetailsPage.next();
    await expect(page.getByRole('link', { name: "This date can't be in the future" })).toBeVisible();

    await applicationDetailsPage.markProbate(deceasedName, died);
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.chooseNo();
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillLastMonth('800');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();

    await expect(summaryPage.valueFor('Name of the deceased')).toHaveText(deceasedName);
    await expect(summaryPage.valueFor('Date of their death')).toHaveText(govUkLong(died));
    const id = applicationId(page);
    await summaryPage.change('Name of the deceased');
    await expect(page).toHaveURL(applicationDetailsPage.path);
    await page.goto(`/applications/${id}/summary`);
    await summaryPage.change('Date of their death');
    await expect(page).toHaveURL(applicationDetailsPage.path);
    await page.goto(`/applications/${id}/summary`);
    await summaryPage.complete();
    await expect(page).toHaveURL(/\/applications\/\d+\/paper\/confirmation$|\/evidence_checks\/\d+\/hmrc\/new$/);
    if (page.url().includes('/confirmation')) {
      await expect(confirmationPage.reference()).toBeVisible();
    }
  });

  // PAPER-28

  test('PAPER-28 An emergency case completes and shows the reason on Check details', async ({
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
    await reachApplicationDetails({ homePage, feeStatusPage, personalDetailsPage });
    await applicationDetailsPage.fillStandard('100.00');
    await applicationDetailsPage.markEmergency(emergencyReason);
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

    await expect(summaryPage.valueFor('Reason for emergency')).toHaveText(emergencyReason);
    const id = applicationId(page);
    await summaryPage.change('Reason for emergency');
    await expect(page).toHaveURL(applicationDetailsPage.path);
    await page.goto(`/applications/${id}/summary`);
    await summaryPage.complete();
    await expect(page).toHaveURL(confirmationPage.path);
    await expect(confirmationPage.reference()).toBeVisible();
  });

  // PAPER-29

  test('PAPER-29 Children in both age bands change the income outcome', async ({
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
  }) => {
    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(dateParts(new Date()));
    await feeStatusPage.next();
    await personalDetailsPage.enter(alexTaylor);
    await personalDetailsPage.next();
    await applicationDetailsPage.fillStandard(partPaymentFee);
    await applicationDetailsPage.next();
    await savingsInvestmentsPage.chooseUnder4250();
    await savingsInvestmentsPage.next();
    await benefitsPage.chooseNo();
    await benefitsPage.next();
    await childrenPage.fillAgeBands('1', '1');
    await childrenPage.next();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await incomePage.fillLastMonth(partPaymentIncome);
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();

    await expect(summaryPage.valueFor('Applicant has children living with them or that they are financially supporting')).toHaveText(
      'Yes',
    );
    await expect(summaryPage.valueFor('Number of children')).toContainText('1 (aged 0-13)');
    await expect(summaryPage.valueFor('Number of children')).toContainText('1 (aged 14+)');
    const id = applicationId(page);
    await summaryPage.change('Number of children');
    await expect(page).toHaveURL(childrenPage.path);
    await page.goto(`/applications/${id}/summary`);
    await summaryPage.complete();

    // Fee £628 and income £1,700 is none with no children. Two children raise the
    // band threshold, so this income is a full remission and opens HMRC.
    await expect(page).toHaveURL(/\/evidence_checks\/\d+\/hmrc\/new$/);
  });

  // PAPER-30

  test('PAPER-30 Average income for the last three calendar months is shown on Check details', async ({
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
    await incomePage.fillIncome('800', 'average');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();

    await expect(summaryPage.valueFor('Income period')).toHaveText('Average income for last three calendar months');
    await summaryPage.change('Income period');
    await expect(page).toHaveURL(incomePage.path);
  });

  // PAPER-31

  test('PAPER-31 None of the above and Child Benefit are validated on the income-kind page', async ({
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
    await incomeKindPage.chooseChildBenefit();
    await incomeKindPage.next();
    await expect(page).toHaveURL(incomeKindPage.path);
    await expect(
      page.getByRole('link', {
        name: 'No children declared on application therefore cannot select Child Benefit. Please return application for clarification',
      }),
    ).toBeVisible();

    await incomeKindPage.uncheckKind('child_benefit');
    await incomeKindPage.chooseNone();
    await incomeKindPage.chooseWages();
    await incomeKindPage.next();
    await expect(page).toHaveURL(incomeKindPage.path);
    await expect(
      page.getByRole('link', {
        name: "Deselect 'None of the above' if you would like to select any of the other options",
      }),
    ).toBeVisible();

    // A failed submit re-renders with the saved income kinds, which are still empty.
    await incomeKindPage.chooseNone();
    await incomeKindPage.next();
    await expect(page).toHaveURL(incomePage.path);
    await incomePage.fillLastMonth('0');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();
    await expect(summaryPage.valueFor("Applicant's income type")).toHaveText(applicantIncomeKindLabel('none_of_the_above'));
  });

  // PAPER-32

  test('PAPER-32 Married Check details shows partner answers and Change links', async ({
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
    incomePage,
    declarationPage,
    summaryPage,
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
    await partnerIncomeKindPage.chooseWages();
    await partnerIncomeKindPage.next();
    await incomePage.fillLastMonth('800');
    await incomePage.next();
    await declarationPage.chooseApplicant();
    await declarationPage.next();

    await expect(summaryPage.valueFor('Status')).toHaveText('Married or living with someone');
    await expect(summaryPage.valueFor("Partner's full name")).toContainText(samPartner.firstName);
    await expect(summaryPage.valueFor("Partner's date of birth")).toHaveText(govUkLong(samPartner));
    await expect(summaryPage.valueFor('Partner’s income type')).toHaveText(applicantIncomeKindLabel('wage'));
    const id = applicationId(page);
    await summaryPage.change("Partner's full name");
    await expect(page).toHaveURL(partnerDetailsPage.path);
    await page.goto(`/applications/${id}/summary`);
    await summaryPage.change('Partner’s income type');
    await expect(page).toHaveURL(partnerIncomeKindPage.path);
  });

  // PAPER-33

  test('PAPER-33 Representative Check details shows the representative and Change links', async ({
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
    await incomePage.fillLastMonth('800');
    await incomePage.next();
    await declarationPage.chooseLegalRepresentative();
    await declarationPage.next();
    await representativePage.fillNames(litigationFriend.firstName, litigationFriend.lastName);
    await representativePage.fillOrganisation('Hale and Co');
    await representativePage.next();

    await expect(summaryPage.valueFor('Declaration and statement of truth signed by')).toHaveText('Legal representative');
    await expect(summaryPage.valueFor('Organisation')).toHaveText('Hale and Co');
    await summaryPage.change('Organisation');
    await expect(page).toHaveURL(representativePage.path);
  });

  // PAPER-35

  test('PAPER-35 Back to previous page keeps the fee status answers', async ({
    page,
    homePage,
    feeStatusPage,
    personalDetailsPage,
  }) => {
    const received = dateParts(new Date());
    await startPaperApplication(homePage);
    await feeStatusPage.fillNotRefund(received);
    await feeStatusPage.next();
    await expect(page).toHaveURL(personalDetailsPage.path);
    await personalDetailsPage.back();
    await expect(page).toHaveURL(feeStatusPage.path);
    await expect(page.locator('#application_day_date_received')).toHaveValue(received.day);
    await expect(page.locator('#application_month_date_received')).toHaveValue(received.month);
    await expect(page.locator('#application_year_date_received')).toHaveValue(received.year);
    await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeChecked();
  });
});
